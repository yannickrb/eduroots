import { users, resources, type User, type InsertUser, type Resource, type InsertResource } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Resource operations
  getResources(userId: number): Promise<Resource[]>;
  getResource(id: number): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  deleteResource(id: number): Promise<boolean>;
  
  // Session store
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private resources: Map<number, Resource>;
  public sessionStore: session.SessionStore;
  private currentUserId: number;
  private currentResourceId: number;

  constructor() {
    this.users = new Map();
    this.resources = new Map();
    this.currentUserId = 1;
    this.currentResourceId = 1;
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Resource operations
  async getResources(userId: number): Promise<Resource[]> {
    return Array.from(this.resources.values()).filter(
      (resource) => resource.userId === userId,
    );
  }

  async getResource(id: number): Promise<Resource | undefined> {
    return this.resources.get(id);
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = this.currentResourceId++;
    const now = new Date();
    const resource: Resource = { 
      ...insertResource, 
      id, 
      createdAt: now
    };
    this.resources.set(id, resource);
    return resource;
  }

  async deleteResource(id: number): Promise<boolean> {
    return this.resources.delete(id);
  }
}

export const storage = new MemStorage();
