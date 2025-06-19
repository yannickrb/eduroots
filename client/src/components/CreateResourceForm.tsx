import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Wand2 } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateContentSchema, GenerateContentInput, Resource } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CreateResourceFormProps {
  onGenerating?: () => void;
  onGenerated?: (resource: Resource) => void;
}

export default function CreateResourceForm({ onGenerating, onGenerated }: CreateResourceFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const { handleSubmit, control, formState: { errors } } = useForm<GenerateContentInput>({
    resolver: zodResolver(generateContentSchema),
    defaultValues: {
      grade: "",
      subject: "",
      topic: "",
      type: "",
      difficulty: "intermediate",
      language: "english"
    }
  });
  
  // Mutation to generate and save content
  const generateMutation = useMutation({
    mutationFn: async (data: GenerateContentInput) => {
      const res = await apiRequest("POST", "/api/content/generate-and-save", data);
      return await res.json();
    },
    onSuccess: (data: Resource) => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Resource generated",
        description: "Your CAPS-aligned resource has been created successfully.",
      });
      if (onGenerated) {
        onGenerated(data);
      }
      setIsLoading(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
    }
  });
  
  const onSubmit = (data: GenerateContentInput) => {
    setIsLoading(true);
    if (onGenerating) {
      onGenerating();
    }
    generateMutation.mutate(data);
  };
  
  return (
    <Card>
      <CardContent className="pt-6">
        <h2 className="text-lg font-medium text-neutral-900 font-poppins">Generate New Resource</h2>
        <p className="mt-1 text-sm text-neutral-600">Create CAPS-aligned content for your classroom</p>
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Controller
                name="grade"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                        <SelectItem key={num} value={String(num)}>
                          Grade {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.grade && (
                <p className="text-sm text-red-500">{errors.grade.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Controller
                name="subject"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mathematics">Mathematics</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="afrikaans">Afrikaans</SelectItem>
                      <SelectItem value="life-science">Life Sciences</SelectItem>
                      <SelectItem value="physical-science">Physical Sciences</SelectItem>
                      <SelectItem value="geography">Geography</SelectItem>
                      <SelectItem value="history">History</SelectItem>
                      <SelectItem value="life-orientation">Life Orientation</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.subject && (
                <p className="text-sm text-red-500">{errors.subject.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Controller
                name="topic"
                control={control}
                render={({ field }) => (
                  <Input 
                    {...field}
                    placeholder="e.g. Fractions, Photosynthesis, Adjectives" 
                  />
                )}
              />
              {errors.topic && (
                <p className="text-sm text-red-500">{errors.topic.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type">Resource Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lesson">Lesson Plan</SelectItem>
                      <SelectItem value="quiz">Quiz</SelectItem>
                      <SelectItem value="worksheet">Worksheet</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type && (
                <p className="text-sm text-red-500">{errors.type.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty (Optional)</Label>
              <Controller
                name="difficulty"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="language">Language (Optional)</Label>
              <Controller
                name="language"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1">
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="afrikaans">Afrikaans</SelectItem>
                        <SelectItem value="zulu">isiZulu</SelectItem>
                        <SelectItem value="xhosa">isiXhosa</SelectItem>
                        <SelectItem value="sotho">Sesotho</SelectItem>
                        <SelectItem value="tswana">Setswana</SelectItem>
                      </SelectContent>
                    </Select>
                  <p className="text-sm text-gray-500">Note: Currently, only English works for proof-of-concept.</p>
                  </div>
                )}
              />
            </div>
          </div>
          
          <div>
            <Button 
              type="submit" 
              disabled={isLoading}
              className="inline-flex items-center"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              {isLoading ? "Generating Resource..." : "Generate Resource"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
