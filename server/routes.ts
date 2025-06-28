import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, isAuthenticated } from "./auth";
import { registerContentRoutes } from "./content";
import { registerResourceRoutes } from "./resources";
import { registerChatbotRoutes } from "./chatbot";
import { getRateLimitStatus } from "./rate-limiter";
import { storage } from "./storage";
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

  // User profile update endpoint
  app.patch("/api/user/profile", isAuthenticated, async (req, res) => {
    try {
      const updateProfileSchema = z.object({
        name: z.string().min(1).optional(),
        school: z.string().optional(),
        department: z.string().optional(),
      });

      const validatedData = updateProfileSchema.parse(req.body);
      const userId = req.user!.id;

      const updatedUser = await storage.updateUserProfile(userId, validatedData);
      res.json(updatedUser);
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(400).json({ error: "Failed to update profile" });
    }
  });

  // User grades update endpoint
  app.patch("/api/user/grades", isAuthenticated, async (req, res) => {
    try {
      const updateGradesSchema = z.object({
        grades: z.array(z.string()).min(1, "At least one grade must be selected"),
      });

      const validatedData = updateGradesSchema.parse(req.body);
      const userId = req.user!.id;
      const user = req.user!;

      // Only teachers can update their grades
      if (user.role !== "teacher") {
        return res.status(403).json({ error: "Only teachers can update grade assignments" });
      }

      const updatedUser = await storage.updateUserGrades(userId, validatedData.grades);
      res.json(updatedUser);
    } catch (error) {
      console.error("Grades update error:", error);
      res.status(400).json({ error: "Failed to update grade assignments" });
    }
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
