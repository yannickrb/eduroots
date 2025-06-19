import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  role: true,
});

// Resource model for storing generated content
export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  grade: text("grade").notNull(),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  type: text("type").notNull(),
  difficulty: text("difficulty"),
  language: text("language").default("english"),
  illustrations: jsonb("illustrations").default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
});

// Content generation schema
export const generateContentSchema = z.object({
  grade: z.string().min(1, "Grade is required"),
  subject: z.string().min(1, "Subject is required"),
  topic: z.string().min(1, "Topic is required"),
  type: z.enum(["lesson", "quiz", "worksheet"], {
    required_error: "Type must be one of: lesson, quiz, worksheet",
  }),
  difficulty: z.string().optional(),
  language: z.string().default("english"),
  illustrations: z.array(z.object({
    description: z.string(),
    context: z.string(),
    grade_appropriateness: z.string(),
    south_african_context: z.string()
  })).optional(),
});

// Chatbot schema
export const chatbotSchema = z.object({
  message: z.string().min(1, "Message is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type GenerateContentInput = z.infer<typeof generateContentSchema>;
export type ChatbotInput = z.infer<typeof chatbotSchema>;
