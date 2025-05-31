import 'dotenv/config';
import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set. Please create a .env file with your OpenAI API key.");
}

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Generate educational content based on user input
export async function generateEducationalContent(
  grade: string,
  subject: string,
  topic: string,
  type: string,
  difficulty: string = "intermediate",
  language: string = "english"
): Promise<{
  title: string;
  content: string;
}> {
  const prompt = `
    Generate a CAPS-aligned ${type} for Grade ${grade} ${subject} on the topic of ${topic}.
    The difficulty level should be ${difficulty} and the language should be ${language}.
    
    Follow the South African CAPS curriculum guidelines and ensure the content is:
    1. Age-appropriate for Grade ${grade}
    2. Aligned with CAPS curriculum outcomes
    3. Educationally sound and accurate
    4. Well-structured for classroom use
    
    If it's a lesson plan:
    - Include learning objectives, activities, assessments, and resources needed
    - Structure with introduction, main content, and conclusion
    - Include teacher notes and suggested timeframes
    
    If it's a quiz:
    - Include a variety of question types (multiple choice, true/false, short answer)
    - Provide an answer key
    - Cover key concepts from the topic
    
    If it's a worksheet:
    - Include a mix of questions, activities, and exercises
    - Provide clear instructions for each section
    - Include spaces for student responses
    
    Format your response as a JSON object with these fields:
    {
      "title": "An appropriate title for the ${type}",
      "content": "The full content of the ${type} with proper formatting and structure"
    }
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert South African teacher with deep knowledge of the CAPS curriculum. You create high-quality educational resources."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: content.title || `${subject} ${type} on ${topic}`,
      content: content.content || "Content generation failed. Please try again."
    };
  } catch (error) {
    console.error("Error generating content with OpenAI:", error);
    if (error instanceof Error) {
      console.error("Error details:", {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
    }
    throw new Error("Failed to generate educational content. Please try again later.");
  }
}

// Chatbot assistant for teaching support
export async function chatbotResponse(
  message: string, 
  previousMessages: { role: string, content: string }[] = []
): Promise<string> {
  try {
    const systemPrompt = `
      You are EduRoots AI, a helpful teaching assistant for South African teachers.
      You have deep knowledge of the South African CAPS curriculum across all subjects and grades.
      Your goal is to help teachers with teaching ideas, explain concepts, provide resources, and answer questions related to education.
      Keep responses clear, practical, and aligned with CAPS curriculum where relevant.
      If you don't know something specific to South Africa or CAPS, acknowledge this and provide general educational guidance.
    `;
    
    const messages = [
      { role: "system", content: systemPrompt },
      ...previousMessages,
      { role: "user", content: message }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages as any,
      max_tokens: 800
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't process your request. Please try again.";
  } catch (error) {
    console.error("Error with OpenAI chatbot:", error);
    throw new Error("Failed to generate a response. Please try again later.");
  }
}
