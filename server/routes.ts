import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, isAuthenticated } from "./auth";
import { registerContentRoutes } from "./content";
import { registerResourceRoutes } from "./resources";
import { registerChatbotRoutes } from "./chatbot";
import { getRateLimitStatus } from "./rate-limiter";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);

  // Set up content generation routes
  registerContentRoutes(app);

  // Set up resource management routes
  registerResourceRoutes(app);

  // Set up chatbot routes
  registerChatbotRoutes(app);

  // Rate limit status endpoint
  app.get("/api/rate-limit", isAuthenticated, (req, res) => {
    const userId = req.user!.id;
    const status = getRateLimitStatus(userId);
    res.json(status);
  });

  // Add a basic /api route for testing
  app.get("/api", (req, res) => {
    res.json({ message: "EduRoots API is running" });
  });

  // Add a /api/readme route for API documentation
  app.get("/api/readme", (req, res) => {
    const apiDocs = {
      name: "EduRoots API",
      version: "1.0.0",
      description: "API for EduRoots - AI-powered assistant for South African teachers",
      endpoints: [
        {
          path: "/api/register",
          method: "POST",
          description: "Register a new user",
          body: { username: "string", password: "string", name: "string", role: "string" }
        },
        {
          path: "/api/login",
          method: "POST",
          description: "Login a user",
          body: { username: "string", password: "string" }
        },
        {
          path: "/api/logout",
          method: "POST",
          description: "Logout current user",
        },
        {
          path: "/api/user",
          method: "GET",
          description: "Get current user information",
          authenticated: true
        },
        {
          path: "/api/content/generate",
          method: "POST",
          description: "Generate educational content",
          authenticated: true,
          body: { 
            grade: "string", 
            subject: "string", 
            topic: "string", 
            type: "string (lesson, quiz, worksheet)", 
            difficulty: "string (optional)", 
            language: "string (optional)" 
          }
        },
        {
          path: "/api/resources",
          method: "GET",
          description: "Get all resources for current user",
          authenticated: true
        },
        {
          path: "/api/resources/:id",
          method: "GET",
          description: "Get a specific resource",
          authenticated: true
        },
        {
          path: "/api/resources/:id/export",
          method: "POST",
          description: "Export a resource as PDF or DOCX",
          authenticated: true,
          body: { format: "string (pdf or docx)" }
        },
        {
          path: "/api/resources/:id",
          method: "DELETE",
          description: "Delete a resource",
          authenticated: true
        },
        {
          path: "/api/chatbot/ask",
          method: "POST",
          description: "Ask a question to the AI assistant",
          authenticated: true,
          body: { message: "string" }
        }
      ]
    };
    
    res.json(apiDocs);
  });

  const httpServer = createServer(app);

  return httpServer;
}
