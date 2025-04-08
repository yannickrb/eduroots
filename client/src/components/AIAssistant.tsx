import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function AIAssistant() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your EduRoots teaching assistant. How can I help you today with CAPS-aligned resources or teaching advice?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to bottom of messages when they change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  // Send message mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await apiRequest("POST", "/api/chatbot/ask", { message });
      return await res.json();
    },
    onSuccess: (data) => {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.message
        }
      ]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to get response: ${error.message}`,
        variant: "destructive",
      });
    }
  });
  
  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === "") return;
    
    // Add user message to chat
    setMessages(prev => [
      ...prev,
      {
        role: "user",
        content: inputValue
      }
    ]);
    
    // Send to API
    chatMutation.mutate(inputValue);
    
    // Clear input
    setInputValue("");
  };
  
  return (
    <Card className="mt-8">
      <CardContent className="pt-6">
        <h2 className="text-lg font-medium text-neutral-900 font-poppins">AI Teaching Assistant</h2>
        <p className="mt-1 text-sm text-neutral-600">Ask questions and get teaching ideas or concept explanations</p>
        
        <div className="mt-4 border border-neutral-200 rounded-lg max-h-64 overflow-y-auto p-4 bg-neutral-50">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`
                  flex
                  ${message.role === "user" ? "ml-12" : "mr-12"}
                `}>
                  {message.role === "assistant" && (
                    <div className="flex-shrink-0 mr-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                    </div>
                  )}
                  
                  <div className={`
                    p-3 rounded-lg max-w-[80%]
                    ${message.role === "user" 
                      ? "bg-primary-light text-neutral-800" 
                      : "bg-neutral-100 text-neutral-800"}
                  `}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  
                  {message.role === "user" && (
                    <div className="flex-shrink-0 ml-3">
                      <div className="w-8 h-8 rounded-full bg-neutral-300 flex items-center justify-center text-white text-xs">
                        U
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {chatMutation.isPending && (
              <div className="flex justify-start">
                <div className="flex">
                  <div className="flex-shrink-0 mr-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-neutral-100 text-neutral-800">
                    <div className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <p className="text-sm">Thinking...</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="mt-4 flex">
          <Input 
            type="text" 
            placeholder="Ask a question about teaching or CAPS curriculum..." 
            className="flex-1"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={chatMutation.isPending}
          />
          <Button 
            type="submit" 
            className="ml-2"
            disabled={chatMutation.isPending || inputValue.trim() === ""}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        
        <div className="mt-2 text-center">
          <Link href="/assistant">
            <a className="text-xs text-primary hover:underline">
              Open full AI Assistant
            </a>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
