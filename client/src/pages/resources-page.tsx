import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/Sidebar";
import ResourceCard from "@/components/ResourceCard";
import ResourceModal from "@/components/ResourceModal";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Resource } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Illustration {
  description: string;
  context: string;
  teaching_purpose: string;
  implementation_notes: string;
}

interface ResourceWithIllustrations extends Resource {
  illustrations: Illustration[];
}

export default function ResourcesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [gradeFilter, setGradeFilter] = useState<string>("");
  const [subjectFilter, setSubjectFilter] = useState<string>("");
  const queryClient = useQueryClient();
  
  // Fetch user's resources
  const { data: resources = [], isLoading: resourcesLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  // Delete resource mutation
  const deleteResourceMutation = useMutation({
    mutationFn: async (resourceId: number) => {
      await apiRequest("DELETE", `/api/resources/${resourceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Resource deleted",
        description: "The resource has been deleted successfully.",
      });
      setIsModalOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to delete resource: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Filter resources
  const filteredResources = resources.filter((resource) => {
    const matchesSearch = searchTerm === "" || 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.topic.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === "" || resource.type === typeFilter;
    const matchesGrade = gradeFilter === "" || resource.grade === gradeFilter;
    const matchesSubject = subjectFilter === "" || resource.subject === subjectFilter;
    
    return matchesSearch && matchesType && matchesGrade && matchesSubject;
  });

  // Get unique values for filters
  const resourceTypes = Array.from(new Set(resources.map(r => r.type)));
  const grades = Array.from(new Set(resources.map(r => r.grade)));
  const subjects = Array.from(new Set(resources.map(r => r.subject)));

  // Handle resource deletion
  const handleDeleteResource = (id: number) => {
    if (confirm("Are you sure you want to delete this resource?")) {
      deleteResourceMutation.mutate(id);
    }
  };

  // Add a function to fetch full resource
  const fetchResourceById = async (id: number): Promise<ResourceWithIllustrations> => {
    const res = await apiRequest("GET", `/api/resources/${id}`);
    const data: any = await res.json();
    // Destructure and explicitly type all fields
    return {
      id: data.id,
      userId: data.userId,
      title: data.title,
      content: data.content,
      grade: data.grade,
      subject: data.subject,
      topic: data.topic,
      type: data.type,
      difficulty: data.difficulty,
      language: data.language,
      createdAt: data.createdAt,
      illustrations: Array.isArray(data.illustrations) ? (data.illustrations as Illustration[]) : [],
    };
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto focus:outline-none md:pt-0 pt-16">
          <div className="py-6">
            <div className="px-4 mx-auto sm:px-6 md:px-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-semibold text-neutral-900 font-poppins">My Resources</h1>
                  <p className="mt-1 text-sm text-neutral-600">Manage all your CAPS-aligned educational resources</p>
                </div>
                <div className="mt-4 md:mt-0">
                  <Button variant="outline" onClick={() => window.history.back()}>
                    Back to Dashboard
                  </Button>
                </div>
              </div>
              
              {/* Search and filters */}
              <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search resources..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Resource Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Types</SelectItem>
                        {resourceTypes.map(type => (
                          <SelectItem key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select value={gradeFilter} onValueChange={setGradeFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Grades</SelectItem>
                        {grades.map(grade => (
                          <SelectItem key={grade} value={grade}>Grade {grade}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Subject" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Subjects</SelectItem>
                        {subjects.map(subject => (
                          <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {(searchTerm || typeFilter || gradeFilter || subjectFilter) && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSearchTerm("");
                          setTypeFilter("");
                          setGradeFilter("");
                          setSubjectFilter("");
                        }}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Resources list */}
              {resourcesLoading ? (
                <div className="py-10 text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                  <p className="mt-3 text-neutral-600">Loading your resources...</p>
                </div>
              ) : filteredResources.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredResources.map((resource) => (
                    <ResourceCard 
                      key={resource.id} 
                      resource={resource} 
                      onView={async () => {
                        const fullResource = await fetchResourceById(resource.id);
                        setSelectedResource(fullResource);
                        setIsModalOpen(true);
                      }}
                      onDelete={() => handleDeleteResource(resource.id)}
                      showDeleteButton={true}
                    />
                  ))}
                </div>
              ) : resources.length > 0 ? (
                <div className="text-center py-10 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
                  <p className="text-neutral-600">No resources match your filters.</p>
                  <p className="text-neutral-500 text-sm mt-1">Try adjusting your search criteria or filters.</p>
                </div>
              ) : (
                <div className="text-center py-10 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
                  <p className="text-neutral-600">You haven't created any resources yet.</p>
                  <p className="text-neutral-500 text-sm mt-1">Go to the Dashboard to create your first CAPS-aligned resource!</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      
      {/* Resource Modal */}
      {selectedResource && (
        <ResourceModal 
          resource={selectedResource}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onDelete={() => handleDeleteResource(selectedResource.id)}
        />
      )}
    </div>
  );
}
