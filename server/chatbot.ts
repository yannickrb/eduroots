import { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "./auth";
import { chatbotRateLimit } from "./rate-limiter";
import { chatbotSchema } from "@shared/schema";
import { chatbotResponse } from "./openai";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export function registerChatbotRoutes(app: Express) {
  // Route for chatbot assistant
  app.post(
    "/api/chatbot/ask",
    isAuthenticated,
    chatbotRateLimit,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // Validate input
        const { message } = chatbotSchema.parse(req.body);
        
        // Store conversation history in the session if not present
        if (!req.session.chatHistory) {
          req.session.chatHistory = [];
        }
        
        // Add user message to history
        req.session.chatHistory.push({ role: "user", content: message });
        
        // Get response from OpenAI
        const response = await chatbotResponse(message, req.session.chatHistory);
        
        // Add AI response to history (limit history to last 10 messages to save space)
        req.session.chatHistory.push({ role: "assistant", content: response });
        if (req.session.chatHistory.length > 10) {
          req.session.chatHistory = req.session.chatHistory.slice(req.session.chatHistory.length - 10);
        }
        
        // Return the response
        res.status(200).json({ message: response });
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

  // Route to clear chat history
  app.post(
    "/api/chatbot/clear",
    isAuthenticated,
    (req: Request, res: Response) => {
      // Clear the chat history from the session
      req.session.chatHistory = [];
      res.status(200).json({ message: "Chat history cleared" });
    }
  );
}
