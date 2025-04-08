import React from "react";
import { Resource } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, GraduationCap, Eye, Download, MoreHorizontal, Trash } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface ResourceCardProps {
  resource: Resource;
  onView: () => void;
  onDelete?: () => void;
  showDeleteButton?: boolean;
}

export default function ResourceCard({ resource, onView, onDelete, showDeleteButton = false }: ResourceCardProps) {
  // Get color based on resource type
  const getBadgeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'lesson':
        return "bg-blue-100 text-blue-800";
      case 'worksheet':
        return "bg-green-100 text-green-800";
      case 'quiz':
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  
  // Format date
  const formatDate = (date: Date) => {
    const now = new Date();
    const resourceDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - resourceDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return "Created yesterday";
    } else if (diffDays < 7) {
      return `Created ${diffDays} days ago`;
    } else {
      return `Created on ${resourceDate.toLocaleDateString()}`;
    }
  };
  
  return (
    <Card className="overflow-hidden bg-white">
      <CardContent className="p-0">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between">
            <Badge className={getBadgeColor(resource.type)} variant="secondary">
              {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
            </Badge>
            <span className="text-xs text-neutral-500">{formatDate(resource.createdAt)}</span>
          </div>
          
          <h3 className="mt-3 text-base font-medium text-neutral-900 truncate">{resource.title}</h3>
          
          <div className="flex items-center mt-2 text-sm text-neutral-500">
            <span className="flex items-center">
              <BookOpen className="h-4 w-4 mr-1.5" />
              {resource.subject}
            </span>
            <span className="flex items-center ml-4">
              <GraduationCap className="h-4 w-4 mr-1.5" />
              Grade {resource.grade}
            </span>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={onView}
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                View
              </Button>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(`/api/resources/${resource.id}/export?format=pdf`, '_blank')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(`/api/resources/${resource.id}/export?format=docx`, '_blank')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export as Word
                </DropdownMenuItem>
                {showDeleteButton && onDelete && (
                  <DropdownMenuItem className="text-red-600" onClick={onDelete}>
                    <Trash className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
