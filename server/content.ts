import { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "./auth";
import { contentGenerationRateLimit } from "./rate-limiter";
import { generateContentSchema, GenerateContentInput } from "@shared/schema";
import { generateEducationalContent } from "./openai";
import { storage } from "./storage";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export function registerContentRoutes(app: Express) {
  // Route to generate educational content
  app.post(
    "/api/content/generate",
    isAuthenticated,
    contentGenerationRateLimit,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // Validate input
        const contentInput = generateContentSchema.parse(req.body);
        
        // Call OpenAI to generate content
        const generatedContent = await generateEducationalContent(
          contentInput.grade,
          contentInput.subject,
          contentInput.topic,
          contentInput.type,
          contentInput.difficulty,
          contentInput.language
        );
        
        // Return the generated content
        res.status(200).json(generatedContent);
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

  // Route to generate and save content in one step
  app.post(
    "/api/content/generate-and-save",
    isAuthenticated,
    contentGenerationRateLimit,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // Validate input
        const contentInput = generateContentSchema.parse(req.body);
        
        // Call OpenAI to generate content
        const generatedContent = await generateEducationalContent(
          contentInput.grade,
          contentInput.subject,
          contentInput.topic,
          contentInput.type,
          contentInput.difficulty,
          contentInput.language
        );
        
        // Save the generated content as a resource
        const resource = await storage.createResource({
          userId: req.user!.id,
          title: generatedContent.title,
          content: generatedContent.content,
          grade: contentInput.grade,
          subject: contentInput.subject,
          topic: contentInput.topic,
          type: contentInput.type,
          difficulty: contentInput.difficulty,
          language: contentInput.language,
        });
        
        // Return the saved resource
        res.status(201).json(resource);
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
}
