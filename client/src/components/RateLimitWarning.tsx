import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Clock, CheckCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface RateLimitStatus {
  contentGeneration: {
    minute: { limit: number; remaining: number; resetTime: number; resetIn: number };
    hour: { limit: number; remaining: number; resetTime: number; resetIn: number };
    day: { limit: number; remaining: number; resetTime: number; resetIn: number };
  };
  chatbot: {
    minute: { limit: number; remaining: number; resetTime: number; resetIn: number };
    hour: { limit: number; remaining: number; resetTime: number; resetIn: number };
    day: { limit: number; remaining: number; resetTime: number; resetIn: number };
  };
}

interface RateLimitWarningProps {
  type: "content" | "chatbot";
  onlyShowWarnings?: boolean;
}

export default function RateLimitWarning({ type, onlyShowWarnings = true }: RateLimitWarningProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  const { data: rateLimits } = useQuery<RateLimitStatus>({
    queryKey: ["/api/rate-limit"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const limits = type === "content" ? rateLimits?.contentGeneration : rateLimits?.chatbot;
  
  useEffect(() => {
    if (!limits) return;

    const updateTimeLeft = () => {
      const now = Date.now();
      const resetTimes = [
        { name: "minute", resetIn: limits.minute.resetIn },
        { name: "hour", resetIn: limits.hour.resetIn },
        { name: "day", resetIn: limits.day.resetIn },
      ];

      // Find the shortest reset time for limits that are near exhaustion
      const nearExhaustion = resetTimes.find(limit => {
        const remaining = limits[limit.name as keyof typeof limits].remaining;
        const total = limits[limit.name as keyof typeof limits].limit;
        return remaining <= total * 0.2; // 20% or less remaining
      });

      if (nearExhaustion && nearExhaustion.resetIn > 0) {
        const minutes = Math.floor(nearExhaustion.resetIn / 60000);
        const seconds = Math.floor((nearExhaustion.resetIn % 60000) / 1000);
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft("");
      }
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [limits]);

  if (!limits) return null;

  const { minute, hour, day } = limits;
  
  // Check if any limits are exhausted
  const isMinuteExhausted = minute.remaining === 0;
  const isHourExhausted = hour.remaining === 0;
  const isDayExhausted = day.remaining === 0;
  
  // Check if any limits are running low (20% or less remaining)
  const isMinuteLow = minute.remaining <= minute.limit * 0.2;
  const isHourLow = hour.remaining <= hour.limit * 0.2;
  const isDayLow = day.remaining <= day.limit * 0.2;

  const hasExhaustedLimits = isMinuteExhausted || isHourExhausted || isDayExhausted;
  const hasLowLimits = isMinuteLow || isHourLow || isDayLow;

  // If onlyShowWarnings is true, only show when there are issues
  if (onlyShowWarnings && !hasExhaustedLimits && !hasLowLimits) {
    return null;
  }

  const getVariant = () => {
    if (hasExhaustedLimits) return "destructive";
    if (hasLowLimits) return "default";
    return "default";
  };

  const getIcon = () => {
    if (hasExhaustedLimits) return <AlertTriangle className="h-4 w-4" />;
    if (hasLowLimits) return <Clock className="h-4 w-4" />;
    return <CheckCircle className="h-4 w-4" />;
  };

  const getMessage = () => {
    if (hasExhaustedLimits) {
      const exhaustedLimits = [];
      if (isMinuteExhausted) exhaustedLimits.push("minute");
      if (isHourExhausted) exhaustedLimits.push("hour");
      if (isDayExhausted) exhaustedLimits.push("day");
      
      return `Rate limit reached for ${exhaustedLimits.join(", ")}. ${timeLeft ? `Resets in ${timeLeft}.` : "Please wait and try again."}`;
    }
    
    if (hasLowLimits) {
      const actionType = type === "content" ? "resource generation" : "messages";
      return `You're running low on ${actionType} limits. Use them wisely!`;
    }
    
    return "You have plenty of usage remaining.";
  };

  return (
    <Alert variant={getVariant() as any} className="mb-4">
      {getIcon()}
      <AlertDescription>
        <div className="space-y-2">
          <p className="text-sm">{getMessage()}</p>
          
          {!onlyShowWarnings && (
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Per minute ({minute.remaining}/{minute.limit})</span>
                  <span>{Math.round((minute.remaining / minute.limit) * 100)}%</span>
                </div>
                <Progress value={(minute.remaining / minute.limit) * 100} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span>Per hour ({hour.remaining}/{hour.limit})</span>
                  <span>{Math.round((hour.remaining / hour.limit) * 100)}%</span>
                </div>
                <Progress value={(hour.remaining / hour.limit) * 100} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span>Per day ({day.remaining}/{day.limit})</span>
                  <span>{Math.round((day.remaining / day.limit) * 100)}%</span>
                </div>
                <Progress value={(day.remaining / day.limit) * 100} className="h-2" />
              </div>
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}