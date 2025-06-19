import { useState } from "react";
import { Resource } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Save, Download, Trash } from "lucide-react";

interface Illustration {
  description: string;
  context: string;
  teaching_purpose: string;
  implementation_notes: string;
  imageUrl?: string;
}

interface ResourceWithIllustrations extends Resource {
  illustrations: Illustration[];
}

interface ResourceModalProps {
  resource: ResourceWithIllustrations;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
}

export default function ResourceModal({ resource, isOpen, onClose, onDelete }: ResourceModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("preview");
  
  // Save resource mutation
  const saveResourceMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/resources", resource);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Resource saved",
        description: "The resource has been saved to your collection.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to save resource: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const formatDate = (date: Date | null) => {
    if (!date) return 'Unknown date';
    return new Date(date).toLocaleDateString();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start">
            <div className="flex-shrink-0 bg-primary-light rounded-full p-2 mr-3">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">{resource.title}</DialogTitle>
              <DialogDescription>
                Grade {resource.grade} | {resource.subject} | Generated on {formatDate(resource.createdAt)}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-grow overflow-hidden">
          {/* Left sidebar with details */}
          <div className="md:col-span-1 space-y-4">
            <div>
              <h4 className="text-sm font-medium text-neutral-900">Resource Details</h4>
              <div className="mt-2 text-sm text-neutral-500 space-y-2">
                <div className="flex items-center">
                  <FileText className="h-4 w-4 mr-1.5" />
                  <span>{resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</span>
                </div>
                <div className="flex items-center">
                  <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Topic: {resource.topic}</span>
                </div>
                <div className="flex items-center">
                  <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  <span>Language: {resource.language ? resource.language.charAt(0).toUpperCase() + resource.language.slice(1) : 'English'}</span>
                </div>
                {resource.difficulty && (
                  <div className="flex items-center">
                    <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Difficulty: {resource.difficulty.charAt(0).toUpperCase() + resource.difficulty.slice(1)}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Button
                className="w-full justify-start"
                onClick={() => window.open(`/api/resources/${resource.id}/export?format=pdf`, '_blank')}
              >
                <Download className="mr-2 h-4 w-4" />
                Download as PDF
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.open(`/api/resources/${resource.id}/export?format=docx`, '_blank')}
              >
                <Download className="mr-2 h-4 w-4" />
                Download as Word
              </Button>
              
              {onDelete && (
                <Button
                  variant="destructive"
                  className="w-full justify-start"
                  onClick={onDelete}
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete Resource
                </Button>
              )}
            </div>
          </div>
          
          {/* Content */}
          <div className="md:col-span-3 flex flex-col overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-grow flex flex-col overflow-hidden">
              <TabsList className="w-full">
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="raw">Raw Content</TabsTrigger>
              </TabsList>
              
              <TabsContent value="preview" className="flex-grow overflow-auto">
                <div className="p-4 border rounded-md bg-white h-full overflow-y-auto">
                  <div 
                    className="prose prose-sm max-w-none" 
                    dangerouslySetInnerHTML={{ 
                      __html: resource.content
                        .replace(/\n/g, '<br />')
                        .split('<div class="illustration">')
                        .map((part, index) => {
                          if (index === 0) return part;
                          
                          const endIndex = part.indexOf('</div>');
                          if (endIndex === -1) return part;
                          
                          const illustrationContent = part.substring(0, endIndex);
                          const remainingContent = part.substring(endIndex + 6);
                          
                          const imgMatch = illustrationContent.match(/<img src="([^"]+)"[^>]*>/);
                          const captionMatch = illustrationContent.match(/<div class="illustration-caption">([^<]*)<\/div>/);
                          
                          if (imgMatch && captionMatch) {
                            return `
                              <div class="my-8 p-4 bg-neutral-50 rounded-lg">
                                <img 
                                  src="${imgMatch[1]}" 
                                  alt="Illustration" 
                                  class="w-full h-auto rounded-lg shadow-sm mb-4"
                                />
                                <div class="text-sm text-neutral-600">
                                  ${captionMatch[1]}
                                </div>
                              </div>
                            ` + remainingContent;
                          }
                          
                          return part;
                        })
                        .join('')
                    }} 
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="raw" className="flex-grow overflow-auto">
                <div className="p-4 border rounded-md bg-neutral-50 h-full overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm">{resource.content}</pre>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
