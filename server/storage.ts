import { users, resources, type User, type InsertUser, type Resource, type InsertResource } from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(id: number): Promise<boolean>;
  updateUserProfile(id: number, data: { name?: string; school?: string; department?: string }): Promise<User>;
  updateUserGrades(id: number, grades: string[]): Promise<User>;
  
  // Resource operations
  getResources(userId: number): Promise<Resource[]>;
  getResource(id: number): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  deleteResource(id: number): Promise<boolean>;
  
  // Session store
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  public sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async deleteUser(id: number): Promise<boolean> {
    try {
      // First delete all user's resources
      await db.delete(resources).where(eq(resources.userId, id));
      
      // Then delete the user
      await db.delete(users).where(eq(users.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  async getResources(userId: number): Promise<Resource[]> {
    return await db.select().from(resources).where(eq(resources.userId, userId));
  }

  async getResource(id: number): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource || undefined;
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const [resource] = await db
      .insert(resources)
      .values({
        ...insertResource,
        difficulty: insertResource.difficulty || null,
        language: insertResource.language || null
      })
      .returning();
    return resource;
  }

  async deleteResource(id: number): Promise<boolean> {
    try {
      await db.delete(resources).where(eq(resources.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting resource:', error);
      return false;
    }
  }

  async updateUserProfile(id: number, data: { name?: string; school?: string; department?: string }): Promise<User> {
    const updateData: any = {};
    
    if (data.name !== undefined) updateData.name = data.name;
    if (data.school !== undefined) updateData.school = data.school;
    if (data.department !== undefined) updateData.department = data.department;

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    
    return updatedUser;
  }

  async updateUserGrades(id: number, grades: string[]): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ grades: JSON.stringify(grades) })
      .where(eq(users.id, id))
      .returning();
    
    return updatedUser;
  }
}

export const storage = new DatabaseStorage();
