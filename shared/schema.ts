import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles enum
export const UserRole = {
  TEACHER: "teacher",
  ADMINISTRATOR: "administrator"
} as const;

export type UserRoleType = typeof UserRole[keyof typeof UserRole];

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(), // 'teacher' or 'administrator'
  grades: text("grades"), // JSON array of grade levels for teachers, null for administrators
  school: text("school"), // Optional school/institution name
  department: text("department"), // Optional department/subject area
});

// Grade levels available in the system
export const GRADE_LEVELS = [
  "R", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"
] as const;

export type GradeLevel = typeof GRADE_LEVELS[number];

// User registration schema with role-specific validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  role: true,
  grades: true,
  school: true,
  department: true,
}).extend({
  role: z.enum(["teacher", "administrator"]),
  grades: z.array(z.enum(GRADE_LEVELS)).optional().transform(
    (grades) => grades ? JSON.stringify(grades) : null
  ),
  school: z.string().optional(),
  department: z.string().optional(),
});

// Registration form schema (before transformation)
export const registrationSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.enum(["teacher", "administrator"]),
  grades: z.array(z.enum(GRADE_LEVELS)).optional(),
  school: z.string().optional(),
  department: z.string().optional(),
}).refine((data) => {
  // Teachers must specify at least one grade level
  if (data.role === "teacher" && (!data.grades || data.grades.length === 0)) {
    return false;
  }
  return true;
}, {
  message: "Teachers must specify at least one grade level",
  path: ["grades"],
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
