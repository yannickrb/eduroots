import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import session from 'express-session';
import FileStore from 'session-file-store';
import { Config } from './config';
import { env } from './env';
import path from 'path';

// Debug logging
console.log('Current working directory:', process.cwd());
console.log('Environment variables:', {
  OPENAI_API_KEY: env.OPENAI_API_KEY ? 'Present' : 'Missing',
  AI_MODEL_TYPE: env.AI_MODEL_TYPE,
  DATABASE_URL: env.DATABASE_URL ? 'Present' : 'Missing'
});

// Test environment variable
console.log('AI Model Type:', env.AI_MODEL_TYPE);
console.log('OPENAI_API_KEY loaded:', env.OPENAI_API_KEY ? 'Yes' : 'No');

// Configure AI based on environment
const config = Config.getInstance();
if (env.AI_MODEL_TYPE === 'ollama') {
  config.useLocalOllama(env.OLLAMA_BASE_URL || 'http://localhost:11434');
  console.log('Configured to use Ollama at:', env.OLLAMA_BASE_URL || 'http://localhost:11434');
} else {
  config.useOpenAI();
  console.log('Configured to use OpenAI');
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files from the public directory
const publicPath = path.join(process.cwd(), 'public');
console.log('Serving static files from:', publicPath);
app.use(express.static(publicPath));

// Configure session middleware with file store
const FileStoreSession = FileStore(session);
app.use(session({
  store: new FileStoreSession({
    path: './sessions',
    ttl: 86400, // 24 hours
    reapInterval: 3600, // Clean up expired sessions every hour
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    retries: 0
  }),
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
