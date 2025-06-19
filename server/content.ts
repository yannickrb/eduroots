import { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "./auth";
import { generateContentSchema, GenerateContentInput } from "@shared/schema";
import { generateEducationalContent, getAIClient, AIError } from "./gen-ai";
import { generatePDF } from "./pdf";
import { storage } from "./storage";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { getTopics } from "./caps-curriculum";
import { config } from "./config";
import { PROMPTS } from "./config/prompts";

export function registerContentRoutes(app: Express) {
  // Route to get topics for a grade and subject
  app.get(
    "/api/content/topics",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { grade, subject } = req.query;
        
        console.log('Received topic request:', { 
          grade, 
          subject,
          query: req.query,
          url: req.url,
          method: req.method,
          headers: req.headers
        });
        
        if (!grade || !subject) {
          console.log('Missing required parameters');
          return res.status(400).json({ 
            error: "Grade and subject are required" 
          });
        }

        console.log('Calling getTopics with:', { grade: Number(grade), subject: String(subject) });
        const topics = await getTopics(Number(grade), String(subject));
        console.log('Found topics:', topics);
        
        // Ensure we're sending an array
        if (!Array.isArray(topics)) {
          console.error('Invalid topics format:', topics);
          return res.status(500).json({ 
            error: "Invalid topics format" 
          });
        }
        
        console.log('Sending response with topics:', topics);
        res.json(topics);
      } catch (error) {
        console.error("Error fetching topics:", error);
        next(error);
      }
    }
  );

  // Route to generate educational content
  app.post(
    "/api/content/generate",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { grade, subject, topic, type, difficulty, language, enableIllustrations } = req.body;
        
        // Validate input
        if (!grade || !subject || !topic || !type || !difficulty || !language) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        // Ensure all required fields are strings
        const validatedInput = {
          grade: String(grade),
          subject: String(subject),
          topic: String(topic),
          type: String(type),
          difficulty: String(difficulty),
          language: String(language),
          enableIllustrations: Boolean(enableIllustrations)
        };

        // Update AI config to enable/disable illustrations
        config.enableIllustrations(validatedInput.enableIllustrations);

        // Generate content
        const content = await generateEducationalContent(
          validatedInput.grade,
          validatedInput.subject,
          validatedInput.topic,
          validatedInput.type,
          validatedInput.difficulty,
          validatedInput.language,
          0 // Temporary resource ID, will be updated when saved
        );

        res.json(content);
      } catch (error) {
        console.error('Error generating content:', error);
        res.status(500).json({ error: 'Failed to generate content' });
      }
    }
  );

  // Route to generate and save content in one step
  app.post(
    "/api/content/generate-and-save",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // Validate input
        const contentInput = generateContentSchema.parse(req.body);
        
        // First create the resource to get an ID
        const resource = await storage.createResource({
          userId: req.user!.id,
          title: "Generating...", // Temporary title
          content: "Generating content...", // Temporary content
          grade: contentInput.grade,
          subject: contentInput.subject,
          topic: contentInput.topic,
          type: contentInput.type,
          difficulty: contentInput.difficulty,
          language: contentInput.language,
          illustrations: []
        });

        if (!resource.id) {
          throw new Error("Failed to create resource");
        }
        
        // Call OpenAI to generate content with the resource ID
        const generatedContent = await generateEducationalContent(
          contentInput.grade,
          contentInput.subject,
          contentInput.topic,
          contentInput.type,
          contentInput.difficulty,
          contentInput.language,
          resource.id
        );
        
        // Update the resource with the generated content
        const updatedResource = await storage.updateResource(resource.id, {
          title: generatedContent.title,
          content: generatedContent.content,
          illustrations: generatedContent.illustrations
        });
        
        // Return the updated resource
        res.status(201).json(updatedResource);
      } catch (error) {
        if (error instanceof ZodError) {
          // Handle validation errors
          const validationError = fromZodError(error);
          return res.status(400).json({ message: validationError.message });
        }
        next(error);
      }
    }
  );

  // Route to export content as PDF
  app.post(
    "/api/content/export-pdf",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { title, content } = req.body;
        
        if (!title || !content) {
          return res.status(400).json({ 
            error: "Title and content are required" 
          });
        }

        const pdf = await generatePDF({ title, content });
        
        // Set headers for PDF download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${title}.pdf"`);
        
        // Send the PDF
        res.send(pdf);
      } catch (error) {
        next(error);
      }
    }
  );

  // Debug endpoint to see raw AI response
  app.post(
    "/api/content/debug-generate",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const contentInput = generateContentSchema.parse(req.body);
        
        const aiConfig = config.getAIConfig();
        const GenAI = getAIClient();
        if (!GenAI) {
          throw new AIError('AI client is not initialized.');
        }

        const prompt = PROMPTS.educationalContent(
          contentInput.grade,
          contentInput.subject,
          contentInput.topic,
          contentInput.type,
          contentInput.difficulty,
          contentInput.language
        );

        const response = await GenAI.chat.completions.create({
          model: aiConfig.type === 'ollama' ? 'gemma3:4b' : (aiConfig.modelName || 'gpt-3.5-turbo'),
          messages: [
            {
              role: "system",
              content: PROMPTS.systemPrompts.educationalContent
            },
            {
              role: "user",
              content: prompt
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
          max_tokens: 2000
        });

        if (!response.choices || response.choices.length === 0) {
          throw new AIError("No response received from AI model");
        }

        const messageContent = response.choices[0].message.content;
        
        // Return the raw response for debugging
        res.json({
          rawResponse: messageContent,
          prompt,
          model: aiConfig.modelName
        });
      } catch (error) {
        next(error);
      }
    }
  );
}
