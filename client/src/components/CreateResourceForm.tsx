import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Wand2, Check, ChevronsUpDown } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateContentSchema, GenerateContentInput, Resource } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/hooks/use-auth";

interface CreateResourceFormProps {
  onGenerating?: () => void;
  onGenerated?: (resource: Resource) => void;
}

export default function CreateResourceForm({ onGenerating, onGenerated }: CreateResourceFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  
  // Get the first grade from the user's role (e.g., "Grade 7,8,9" -> "7")
  const defaultGrade = user?.role?.split(',')[0]?.replace('Grade ', '') || '';
  
  const { handleSubmit, control, watch, formState: { errors } } = useForm<GenerateContentInput>({
    resolver: zodResolver(generateContentSchema),
    defaultValues: {
      grade: defaultGrade,
      subject: "",
      topic: "",
      type: "lesson",
      difficulty: "intermediate",
      language: "english"
    }
  });
  
  const selectedGrade = watch("grade");
  const selectedSubject = watch("subject");

  // Fetch topics based on grade and subject
  const { data: topics = [], isLoading: isLoadingTopics } = useQuery({
    queryKey: ['topics', selectedGrade, selectedSubject],
    queryFn: async () => {
      if (!selectedGrade || !selectedSubject) {
        console.log('Missing grade or subject:', { grade: selectedGrade, subject: selectedSubject });
        return [];
      }
      
      const url = `/api/content/topics?grade=${encodeURIComponent(selectedGrade)}&subject=${encodeURIComponent(selectedSubject)}`;
      console.log('Fetching topics from URL:', url);
      
      try {
        const res = await apiRequest('GET', url);
        console.log('Response status:', res.status);
        const data = await res.json();
        console.log('Received topics data:', data);
        
        if (!Array.isArray(data)) {
          console.error('Invalid response format:', data);
          return [];
        }
        
        return data;
      } catch (error) {
        console.error('Error fetching topics:', error);
        return [];
      }
    },
    enabled: !!selectedGrade && !!selectedSubject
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
  
  const [difficulty, setDifficulty] = useState<string>('medium');
  const [language, setLanguage] = useState<string>('en');
  const [enableIllustrations, setEnableIllustrations] = useState<boolean>(false);
  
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
                      <SelectItem value="life-science">Life Sciences</SelectItem>
                      <SelectItem value="physical-science">Physical Sciences</SelectItem>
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
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between",
                          !field.value && "text-muted-foreground"
                        )}
                        disabled={!selectedGrade || !selectedSubject || isLoadingTopics}
                      >
                        {isLoadingTopics ? "Loading topics..." : field.value || "Select or type a topic"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search or type a topic..." />
                        <CommandEmpty>No topic found.</CommandEmpty>
                        <CommandGroup>
                          {topics.length === 0 ? (
                            <CommandItem disabled>No topics available</CommandItem>
                          ) : (
                            topics.map((topic: string) => (
                              <CommandItem
                                key={topic}
                                value={topic}
                                onSelect={() => {
                                  field.onChange(topic);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === topic ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {topic}
                              </CommandItem>
                            ))
                          )}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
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
                )}
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={enableIllustrations}
                onChange={(e) => setEnableIllustrations(e.target.checked)}
                className="form-checkbox h-5 w-5 text-blue-600"
              />
              <span className="text-gray-700">Enable illustrations (may increase generation time)</span>
            </label>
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
