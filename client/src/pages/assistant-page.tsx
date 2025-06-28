import { useState, useRef, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import RateLimitWarning from "@/components/RateLimitWarning";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

export default function AssistantPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your EduRoots teaching assistant. How can I help you today with CAPS-aligned resources or teaching advice?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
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
          content: data.message,
          timestamp: new Date()
        }
      ]);
    },
    onError: (error: any) => {
      let title = "Error";
      let description = `Failed to get response: ${error.message}`;
      
      // Handle rate limit errors specifically
      if (error.status === 429) {
        title = "Rate limit reached";
        if (error.data?.type === "chatbot") {
          description = error.data.message || "You've reached your messaging limit. Please wait before sending another message.";
        }
      }
      
      toast({
        title,
        description,
        variant: "destructive",
      });
    }
  });
  
  // Clear chat mutation
  const clearChatMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/chatbot/clear");
    },
    onSuccess: () => {
      setMessages([
        {
          role: "assistant",
          content: "Chat history cleared. How can I assist you today?",
          timestamp: new Date()
        }
      ]);
      toast({
        title: "Chat cleared",
        description: "Your chat history has been cleared.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to clear chat: ${error.message}`,
        variant: "destructive",
      });
    }
  });
  
  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === "") return;
    
    // Add user message to the chat
    setMessages(prev => [
      ...prev,
      {
        role: "user",
        content: inputValue,
        timestamp: new Date()
      }
    ]);
    
    // Send to API
    chatMutation.mutate(inputValue);
    
    // Clear input
    setInputValue("");
  };
  
  // Handle clear chat
  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear the chat history?")) {
      clearChatMutation.mutate();
    }
  };
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto focus:outline-none md:pt-0 pt-16">
          <div className="py-6">
            <div className="px-4 mx-auto sm:px-6 md:px-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-semibold text-neutral-900 font-poppins">AI Teaching Assistant</h1>
                  <p className="mt-1 text-sm text-neutral-600">Ask questions and get teaching ideas or concept explanations</p>
                </div>
                <div className="mt-4 sm:mt-0">
                  <Button variant="outline" onClick={handleClearChat} disabled={clearChatMutation.isPending}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Clear Chat
                  </Button>
                </div>
              </div>
              
              {/* Rate Limiting Warning */}
              <RateLimitWarning type="chatbot" />
              
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>CAPS Curriculum Assistant</CardTitle>
                  <CardDescription>
                    Ask me anything about the South African CAPS curriculum, teaching strategies, or help creating educational content.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Chat Messages */}
                  <div className="h-[50vh] overflow-y-auto p-4 bg-neutral-50 border-y">
                    <div className="space-y-4">
                      {messages.map((message, index) => (
                        <div 
                          key={index} 
                          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`
                            max-w-[80%] p-3 rounded-lg
                            ${message.role === "user" 
                              ? "bg-primary-light text-neutral-800" 
                              : "bg-white border border-neutral-200 text-neutral-800"}
                          `}>
                            {message.role === "assistant" ? (
                              <div className="prose prose-sm max-w-none">
                                <ReactMarkdown>{message.content}</ReactMarkdown>
                              </div>
                            ) : (
                              <p className="whitespace-pre-wrap">{message.content}</p>
                            )}
                            <div className="mt-1 text-right">
                              <span className="text-xs text-neutral-500">
                                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {chatMutation.isPending && (
                        <div className="flex justify-start">
                          <div className="max-w-[80%] p-3 rounded-lg bg-white border border-neutral-200">
                            <div className="flex items-center">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              <p>Thinking...</p>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </div>
                  
                  {/* Chat Input */}
                  <div className="p-4">
                    <form onSubmit={handleSubmit} className="flex">
                      <Input
                        placeholder="Ask a question about teaching or CAPS curriculum..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={chatMutation.isPending}
                        className="flex-1"
                      />
                      <Button 
                        type="submit" 
                        disabled={chatMutation.isPending || inputValue.trim() === ""} 
                        className="ml-2"
                      >
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
              
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-lg font-medium text-neutral-900 mb-4">Suggested Questions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "How can I teach fractions to Grade 3 students using manipulatives?",
                    "What are some engaging activities for teaching photosynthesis to Grade 6?",
                    "Can you suggest assessment strategies for a Grade 10 history class?",
                    "How do I accommodate different learning styles in my Grade 8 classroom?",
                    "What are the CAPS requirements for teaching geometry in Grade 5?",
                    "How can I incorporate digital literacy into my language lessons?"
                  ].map((question, index) => (
                    <Button 
                      key={index} 
                      variant="outline" 
                      className="justify-start h-auto py-2 px-3 text-left"
                      onClick={() => {
                        setInputValue(question);
                      }}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
