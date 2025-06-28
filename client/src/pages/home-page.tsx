import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/Sidebar";
import CreateResourceForm from "@/components/CreateResourceForm";
import ResourceCard from "@/components/ResourceCard";
import AIAssistant from "@/components/AIAssistant";
import CapsLinks from "@/components/CapsLinks";
import ResourceModal from "@/components/ResourceModal";
import LoadingOverlay from "@/components/LoadingOverlay";
import RateLimitWarning from "@/components/RateLimitWarning";
import { useQuery } from "@tanstack/react-query";
import { Resource } from "@shared/schema";
import { Link } from "wouter";

export default function HomePage() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  
  // Fetch user's resources
  const { data: resources = [], isLoading: resourcesLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  // Get only the latest 3 resources
  const recentResources = resources
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto focus:outline-none md:pt-0 pt-16">
          <div className="py-6">
            <div className="px-4 mx-auto sm:px-6 md:px-8">
              <h1 className="text-2xl font-semibold text-neutral-900 font-poppins">Welcome back, {user?.name.split(' ')[0]}!</h1>
              <p className="mt-1 text-sm text-neutral-600">What would you like to create today?</p>
            </div>
            
            <div className="px-4 mx-auto mt-8 sm:px-6 md:px-8">
              {/* Rate Limiting Warning */}
              <RateLimitWarning type="content" />
              
              {/* Resource Generation Form */}
              <CreateResourceForm 
                onGenerating={() => setIsLoading(true)}
                onGenerated={(resource) => {
                  setIsLoading(false);
                  setSelectedResource(resource);
                  setIsModalOpen(true);
                }}
              />
              
              {/* Recent Resources Section */}
              <div className="mt-8">
                <h2 className="text-lg font-medium text-neutral-900 font-poppins">Recent Resources</h2>
                <p className="mt-1 text-sm text-neutral-600">Quick access to your recently created content</p>
                
                {resourcesLoading ? (
                  <div className="py-10 text-center">
                    <div className="inline-block loader ease-linear rounded-full border-4 border-t-4 border-neutral-200 h-10 w-10"></div>
                    <p className="mt-3 text-neutral-600">Loading your resources...</p>
                  </div>
                ) : recentResources.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2 lg:grid-cols-3">
                    {recentResources.map((resource) => (
                      <ResourceCard 
                        key={resource.id} 
                        resource={resource} 
                        onView={() => {
                          setSelectedResource(resource);
                          setIsModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center border border-dashed border-neutral-300 rounded-lg mt-4">
                    <p className="text-neutral-600">You haven't created any resources yet.</p>
                    <p className="text-neutral-500 text-sm mt-1">Use the form above to create your first CAPS-aligned resource!</p>
                  </div>
                )}
                
                {resources.length > 3 && (
                  <div className="mt-6 text-center">
                    <Link href="/resources">
                      <a className="inline-flex items-center text-sm font-medium text-primary hover:text-primary-dark">
                        View all resources
                        <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </a>
                    </Link>
                  </div>
                )}
              </div>
              
              {/* AI Assistant Section */}
              <AIAssistant />
              
              {/* CAPS Curriculum Links */}
              <CapsLinks />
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
        />
      )}
      
      {/* Loading Overlay */}
      <LoadingOverlay isLoading={isLoading} message="Generating your resource..." />
    </div>
  );
}
