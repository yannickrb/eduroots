import { Request, Response, NextFunction } from "express";

// Rate limiting configuration
const RATE_LIMITS = {
  // Per user limits
  CONTENT_GENERATION: {
    PER_MINUTE: 3,
    PER_HOUR: 10,
    PER_DAY: 30
  },
  CHATBOT: {
    PER_MINUTE: 10,
    PER_HOUR: 50,
    PER_DAY: 200
  }
};

// In-memory store for rate limiting (in production, consider Redis)
interface RateLimitData {
  count: number;
  resetTime: number;
}

interface UserLimits {
  contentGeneration: {
    minute: RateLimitData;
    hour: RateLimitData;
    day: RateLimitData;
  };
  chatbot: {
    minute: RateLimitData;
    hour: RateLimitData;
    day: RateLimitData;
  };
}

const rateLimitStore: Map<number, UserLimits> = new Map();

// Helper function to create empty rate limit data
function createRateLimitData(windowMs: number): RateLimitData {
  return {
    count: 0,
    resetTime: Date.now() + windowMs
  };
}

// POC: Track total user count limit
const MAX_USERS = 100;
let totalUserCount = 0;

// Helper function to get or create user limits
function getUserLimits(userId: number): UserLimits {
  if (!rateLimitStore.has(userId)) {
    // POC: Check if we've reached the user limit
    if (totalUserCount >= MAX_USERS) {
      throw new Error(`POC user limit reached: Maximum ${MAX_USERS} users allowed`);
    }
    
    rateLimitStore.set(userId, {
      contentGeneration: {
        minute: createRateLimitData(60 * 1000), // 1 minute
        hour: createRateLimitData(60 * 60 * 1000), // 1 hour
        day: createRateLimitData(24 * 60 * 60 * 1000) // 1 day
      },
      chatbot: {
        minute: createRateLimitData(60 * 1000),
        hour: createRateLimitData(60 * 60 * 1000),
        day: createRateLimitData(24 * 60 * 60 * 1000)
      }
    });
    totalUserCount++;
  }
  return rateLimitStore.get(userId)!;
}

// Helper function to check and update rate limit
function checkRateLimit(
  limitData: RateLimitData,
  limit: number,
  windowMs: number
): { allowed: boolean; resetTime: number } {
  const now = Date.now();
  
  // Reset if window has expired
  if (now > limitData.resetTime) {
    limitData.count = 0;
    limitData.resetTime = now + windowMs;
  }
  
  // Check if limit is exceeded
  if (limitData.count >= limit) {
    return { allowed: false, resetTime: limitData.resetTime };
  }
  
  // Increment and allow
  limitData.count++;
  return { allowed: true, resetTime: limitData.resetTime };
}

// Content generation rate limiter middleware
export function contentGenerationRateLimit(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  const userId = req.user.id;
  
  try {
    const userLimits = getUserLimits(userId);
    const limits = RATE_LIMITS.CONTENT_GENERATION;
  
    // Check minute limit
    const minuteCheck = checkRateLimit(
      userLimits.contentGeneration.minute,
      limits.PER_MINUTE,
      60 * 1000
    );
    
    if (!minuteCheck.allowed) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `You can only generate ${limits.PER_MINUTE} resources per minute. Please wait and try again.`,
        resetTime: minuteCheck.resetTime,
        type: "content_generation"
      });
    }
    
    // Check hour limit
    const hourCheck = checkRateLimit(
      userLimits.contentGeneration.hour,
      limits.PER_HOUR,
      60 * 60 * 1000
    );
    
    if (!hourCheck.allowed) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `You can only generate ${limits.PER_HOUR} resources per hour. Please wait and try again.`,
        resetTime: hourCheck.resetTime,
        type: "content_generation"
      });
    }
    
    // Check day limit
    const dayCheck = checkRateLimit(
      userLimits.contentGeneration.day,
      limits.PER_DAY,
      24 * 60 * 60 * 1000
    );
    
    if (!dayCheck.allowed) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `You can only generate ${limits.PER_DAY} resources per day. Your limit will reset tomorrow.`,
        resetTime: dayCheck.resetTime,
        type: "content_generation"
      });
    }

    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit-Minute': limits.PER_MINUTE.toString(),
      'X-RateLimit-Remaining-Minute': (limits.PER_MINUTE - userLimits.contentGeneration.minute.count).toString(),
      'X-RateLimit-Reset-Minute': Math.ceil(userLimits.contentGeneration.minute.resetTime / 1000).toString(),
      'X-RateLimit-Limit-Hour': limits.PER_HOUR.toString(),
      'X-RateLimit-Remaining-Hour': (limits.PER_HOUR - userLimits.contentGeneration.hour.count).toString(),
      'X-RateLimit-Reset-Hour': Math.ceil(userLimits.contentGeneration.hour.resetTime / 1000).toString(),
      'X-RateLimit-Limit-Day': limits.PER_DAY.toString(),
      'X-RateLimit-Remaining-Day': (limits.PER_DAY - userLimits.contentGeneration.day.count).toString(),
      'X-RateLimit-Reset-Day': Math.ceil(userLimits.contentGeneration.day.resetTime / 1000).toString()
    });
    
    next();
  } catch (error) {
    return res.status(503).json({
      error: "Service unavailable",
      message: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
}

// Chatbot rate limiter middleware
export function chatbotRateLimit(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  const userId = req.user.id;
  const userLimits = getUserLimits(userId);
  const limits = RATE_LIMITS.CHATBOT;
  
  // Check minute limit
  const minuteCheck = checkRateLimit(
    userLimits.chatbot.minute,
    limits.PER_MINUTE,
    60 * 1000
  );
  
  if (!minuteCheck.allowed) {
    return res.status(429).json({
      error: "Rate limit exceeded",
      message: `You can only send ${limits.PER_MINUTE} messages per minute. Please wait and try again.`,
      resetTime: minuteCheck.resetTime,
      type: "chatbot"
    });
  }
  
  // Check hour limit
  const hourCheck = checkRateLimit(
    userLimits.chatbot.hour,
    limits.PER_HOUR,
    60 * 60 * 1000
  );
  
  if (!hourCheck.allowed) {
    return res.status(429).json({
      error: "Rate limit exceeded",
      message: `You can only send ${limits.PER_HOUR} messages per hour. Please wait and try again.`,
      resetTime: hourCheck.resetTime,
      type: "chatbot"
    });
  }
  
  // Check day limit
  const dayCheck = checkRateLimit(
    userLimits.chatbot.day,
    limits.PER_DAY,
    24 * 60 * 60 * 1000
  );
  
  if (!dayCheck.allowed) {
    return res.status(429).json({
      error: "Rate limit exceeded",
      message: `You can only send ${limits.PER_DAY} messages per day. Your limit will reset tomorrow.`,
      resetTime: dayCheck.resetTime,
      type: "chatbot"
    });
  }
  
  // Add rate limit headers
  res.set({
    'X-RateLimit-Limit-Minute': limits.PER_MINUTE.toString(),
    'X-RateLimit-Remaining-Minute': (limits.PER_MINUTE - userLimits.chatbot.minute.count).toString(),
    'X-RateLimit-Reset-Minute': Math.ceil(userLimits.chatbot.minute.resetTime / 1000).toString(),
    'X-RateLimit-Limit-Hour': limits.PER_HOUR.toString(),
    'X-RateLimit-Remaining-Hour': (limits.PER_HOUR - userLimits.chatbot.hour.count).toString(),
    'X-RateLimit-Reset-Hour': Math.ceil(userLimits.chatbot.hour.resetTime / 1000).toString(),
    'X-RateLimit-Limit-Day': limits.PER_DAY.toString(),
    'X-RateLimit-Remaining-Day': (limits.PER_DAY - userLimits.chatbot.day.count).toString(),
    'X-RateLimit-Reset-Day': Math.ceil(userLimits.chatbot.day.resetTime / 1000).toString()
  });
  
  next();
}

// Function to get current rate limit status for a user
export function getRateLimitStatus(userId: number) {
  const userLimits = getUserLimits(userId);
  const now = Date.now();
  
  return {
    contentGeneration: {
      minute: {
        limit: RATE_LIMITS.CONTENT_GENERATION.PER_MINUTE,
        remaining: Math.max(0, RATE_LIMITS.CONTENT_GENERATION.PER_MINUTE - userLimits.contentGeneration.minute.count),
        resetTime: userLimits.contentGeneration.minute.resetTime,
        resetIn: Math.max(0, userLimits.contentGeneration.minute.resetTime - now)
      },
      hour: {
        limit: RATE_LIMITS.CONTENT_GENERATION.PER_HOUR,
        remaining: Math.max(0, RATE_LIMITS.CONTENT_GENERATION.PER_HOUR - userLimits.contentGeneration.hour.count),
        resetTime: userLimits.contentGeneration.hour.resetTime,
        resetIn: Math.max(0, userLimits.contentGeneration.hour.resetTime - now)
      },
      day: {
        limit: RATE_LIMITS.CONTENT_GENERATION.PER_DAY,
        remaining: Math.max(0, RATE_LIMITS.CONTENT_GENERATION.PER_DAY - userLimits.contentGeneration.day.count),
        resetTime: userLimits.contentGeneration.day.resetTime,
        resetIn: Math.max(0, userLimits.contentGeneration.day.resetTime - now)
      }
    },
    chatbot: {
      minute: {
        limit: RATE_LIMITS.CHATBOT.PER_MINUTE,
        remaining: Math.max(0, RATE_LIMITS.CHATBOT.PER_MINUTE - userLimits.chatbot.minute.count),
        resetTime: userLimits.chatbot.minute.resetTime,
        resetIn: Math.max(0, userLimits.chatbot.minute.resetTime - now)
      },
      hour: {
        limit: RATE_LIMITS.CHATBOT.PER_HOUR,
        remaining: Math.max(0, RATE_LIMITS.CHATBOT.PER_HOUR - userLimits.chatbot.hour.count),
        resetTime: userLimits.chatbot.hour.resetTime,
        resetIn: Math.max(0, userLimits.chatbot.hour.resetTime - now)
      },
      day: {
        limit: RATE_LIMITS.CHATBOT.PER_DAY,
        remaining: Math.max(0, RATE_LIMITS.CHATBOT.PER_DAY - userLimits.chatbot.day.count),
        resetTime: userLimits.chatbot.day.resetTime,
        resetIn: Math.max(0, userLimits.chatbot.day.resetTime - now)
      }
    }
  };
}

// Cleanup old entries (run periodically)
export function cleanupRateLimit() {
  const now = Date.now();
  const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);
  
  rateLimitStore.forEach((limits, userId) => {
    // Remove users who haven't made requests in a week
    const lastActivity = Math.max(
      limits.contentGeneration.day.resetTime,
      limits.chatbot.day.resetTime
    );
    
    if (lastActivity < oneWeekAgo) {
      rateLimitStore.delete(userId);
    }
  });
}

// Start cleanup interval
setInterval(cleanupRateLimit, 60 * 60 * 1000); // Run every hour