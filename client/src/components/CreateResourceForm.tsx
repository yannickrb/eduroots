import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Wand2 } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateContentSchema, GenerateContentInput, Resource, GRADE_LEVELS } from "@shared/schema";
import { getTopicNames } from "@shared/caps-topics";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateResourceFormProps {
  onGenerating?: () => void;
  onGenerated?: (resource: Resource) => void;
}

export default function CreateResourceForm({ onGenerating, onGenerated }: CreateResourceFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  // Get available grades based on user role
  const getAvailableGrades = () => {
    if (!user) return [];
    
    // Administrators can access all grades
    if (user.role === "administrator") {
      return GRADE_LEVELS;
    }
    
    // Teachers can only access their assigned grades
    if (user.role === "teacher" && user.grades) {
      try {
        const userGrades = JSON.parse(user.grades);
        return userGrades.sort((a: string, b: string) => {
          if (a === "R") return -1;
          if (b === "R") return 1;
          return parseInt(a) - parseInt(b);
        });
      } catch (error) {
        console.error("Error parsing user grades:", error);
        return [];
      }
    }
    
    return [];
  };

  // Get available subjects based on user role and department
  const getAvailableSubjects = () => {
    const allSubjects = [
      { value: "mathematics", label: "Mathematics" },
      { value: "english", label: "English" }
    ];
    
    if (!user) return allSubjects;
    
    // Administrators can access all subjects
    if (user.role === "administrator") {
      return allSubjects;
    }
    
    // Teachers can access all subjects unless limited by department
    if (user.role === "teacher") {
      // If teacher has a department specified, filter subjects
      if (user.department) {
        const dept = user.department.toLowerCase();
        if (dept.includes("math") || dept.includes("mathematics")) {
          return allSubjects.filter(s => s.value === "mathematics");
        }
        if (dept.includes("english") || dept.includes("language")) {
          return allSubjects.filter(s => s.value === "english");
        }
      }
      // Default: teachers can access all subjects
      return allSubjects;
    }
    
    return allSubjects;
  };

  const availableGrades = getAvailableGrades();
  const availableSubjects = getAvailableSubjects();
  
  // Get available topics based on selected grade and subject
  const availableTopics = useMemo(() => {
    if (!selectedGrade || !selectedSubject) return [];
    
    // Map subject values to proper case for CAPS lookup
    const subjectMap: { [key: string]: string } = {
      'english': 'English',
      'mathematics': 'Mathematics'
    };
    
    const mappedSubject = subjectMap[selectedSubject.toLowerCase()] || selectedSubject;
    const topics = getTopicNames(selectedGrade, mappedSubject);
    
    console.log('Topic lookup:', { selectedGrade, selectedSubject, mappedSubject, topicsFound: topics.length });
    return topics;
  }, [selectedGrade, selectedSubject]);
  
  const { handleSubmit, control, formState: { errors } } = useForm<GenerateContentInput>({
    resolver: zodResolver(generateContentSchema),
    defaultValues: {
      grade: "",
      subject: "",
      topic: "",
      type: undefined,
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
    onError: (error: any) => {
      let title = "Generation failed";
      let description = error.message;
      
      // Handle rate limit errors specifically
      if (error.status === 429) {
        title = "Rate limit reached";
        if (error.data?.type === "content_generation") {
          description = error.data.message || "You've reached your resource generation limit. Please wait before trying again.";
        }
      }
      
      toast({
        title,
        description,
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
  
  // Show message if user has no available grades or subjects
  if (availableGrades.length === 0 || availableSubjects.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-lg font-medium text-neutral-900 font-poppins">Generate New Resource</h2>
          <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-md">
            <p className="text-sm text-orange-700">
              {availableGrades.length === 0 
                ? "No grade levels assigned to your account. Please contact an administrator to assign grade levels to enable resource generation."
                : "No subjects available. Please contact an administrator to configure subject access."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <h2 className="text-lg font-medium text-neutral-900 font-poppins">Generate New Resource</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Create CAPS-aligned content for your classroom
          {user?.role === "teacher" && availableGrades.length < GRADE_LEVELS.length && (
            <span className="block text-xs text-neutral-500 mt-1">
              Available for Grade {availableGrades.join(", ")}
            </span>
          )}
        </p>
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Controller
                name="grade"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedGrade(value);
                    }}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGrades.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          Grade {grade}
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
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedSubject(value);
                    }}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSubjects.map((subject) => (
                        <SelectItem key={subject.value} value={subject.value}>
                          {subject.label}
                        </SelectItem>
                      ))}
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
                  <Popover open={topicOpen} onOpenChange={setTopicOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={topicOpen}
                        className="w-full justify-between"
                      >
                        {field.value
                          ? availableTopics.find((topic) => topic === field.value) || field.value
                          : "Select or type a topic..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput 
                          placeholder="Search topics or type custom..."
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                          }}
                        />
                        <CommandList>
                          {availableTopics.length > 0 ? (
                            <>
                              <CommandEmpty>No topics found.</CommandEmpty>
                              <CommandGroup>
                                {availableTopics.map((topic) => (
                                  <CommandItem
                                    key={topic}
                                    onSelect={() => {
                                      field.onChange(topic);
                                      setTopicOpen(false);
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
                                ))}
                              </CommandGroup>
                            </>
                          ) : (
                            <CommandEmpty>
                              {selectedGrade && selectedSubject
                                ? "Type a custom topic above"
                                : "Select Grade and Subject first to see CAPS topics."}
                            </CommandEmpty>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.topic && (
                <p className="text-sm text-red-500">{errors.topic.message}</p>
              )}
              {availableTopics.length > 0 && (
                <p className="text-xs text-neutral-500">
                  Choose from CAPS-aligned topics or type your own
                </p>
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
