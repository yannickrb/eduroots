import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import DeleteUserButton from "@/components/DeleteUserButton";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Sprout
} from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Get first and last initial for the avatar
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.split(" ");
    if (parts.length === 1) return parts[0].charAt(0);
    return parts[0].charAt(0) + parts[parts.length - 1].charAt(0);
  };

  // Format user role with grades for teachers
  const formatUserRole = (role: string, grades: string | null) => {
    if (role === "administrator") {
      return "Administrator";
    }
    
    if (role === "teacher") {
      if (grades) {
        try {
          const gradeArray = JSON.parse(grades);
          if (gradeArray && gradeArray.length > 0) {
            // Sort grades properly (R, 1, 2, ..., 12)
            const sortedGrades = gradeArray.sort((a: string, b: string) => {
              if (a === "R") return -1;
              if (b === "R") return 1;
              return parseInt(a) - parseInt(b);
            });
            
            // Format grade display
            if (sortedGrades.length === 1) {
              return `Grade ${sortedGrades[0]} Teacher`;
            } else if (sortedGrades.length <= 3) {
              return `Grade ${sortedGrades.join(", ")} Teacher`;
            } else {
              return `Grade ${sortedGrades[0]}-${sortedGrades[sortedGrades.length - 1]} Teacher`;
            }
          }
        } catch (error) {
          console.error("Error parsing grades:", error);
        }
      }
      return "Teacher";
    }
    
    return role; // fallback
  };
  
  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      logoutMutation.mutate();
    }
  };
  
  const navItems = [
    { href: "/", label: "Dashboard", icon: <LayoutDashboard className="text-lg mr-3" /> },
    { href: "/resources", label: "My Resources", icon: <FileText className="text-lg mr-3" /> },
    { href: "/assistant", label: "AI Assistant", icon: <MessageSquare className="text-lg mr-3" /> },
    { href: "/caps-guidelines", label: "CAPS Guidelines", icon: <BookOpen className="text-lg mr-3" /> },
    { href: "/settings", label: "Settings", icon: <Settings className="text-lg mr-3" /> },
  ];
  
  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-white border-r border-neutral-200">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 border-b border-neutral-200">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Sprout className="h-5 w-5 text-white" />
              </div>
              <h1 className="ml-2 text-xl font-semibold text-neutral-800 font-poppins">EduRoots</h1>
            </div>
          </div>
          
          {/* User info */}
          <div className="pt-5 pb-4 border-b border-neutral-200">
            <div className="flex items-center px-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-white font-medium">
                  {getInitials(user?.name || "")}
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-neutral-800">{user?.name}</p>
                <p className="text-xs text-neutral-500">{formatUserRole(user?.role || "", user?.grades || null)}</p>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          <div className="flex-1 py-4 overflow-y-auto">
            <nav className="px-2 space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <a className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    location === item.href 
                      ? "bg-primary text-white" 
                      : "text-neutral-700 hover:bg-neutral-100"
                  }`}>
                    {item.icon}
                    {item.label}
                  </a>
                </Link>
              ))}
            </nav>
          </div>
          
          {/* Logout and Delete Account */}
          <div className="p-4 border-t border-neutral-200 space-y-2">
            <Button 
              variant="ghost" 
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-neutral-700 rounded-md hover:bg-neutral-100"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="text-lg mr-3" />
              {logoutMutation.isPending ? "Logging out..." : "Log out"}
            </Button>
            <DeleteUserButton />
          </div>
        </div>
      </div>
      
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-10 flex items-center h-16 bg-white border-b border-neutral-200 px-4">
        <Button variant="ghost" size="sm" className="mr-2" onClick={() => setMobileMenuOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Sprout className="h-5 w-5 text-white" />
          </div>
          <h1 className="ml-2 text-xl font-semibold text-neutral-800 font-poppins">EduRoots</h1>
        </div>
      </div>
      
      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-neutral-900 bg-opacity-50">
          <div className="absolute top-0 left-0 h-full w-64 bg-white">
            {/* Close button */}
            <div className="flex justify-end p-4">
              <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            {/* Logo */}
            <div className="flex items-center justify-center h-16 px-4 border-b border-neutral-200">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Sprout className="h-5 w-5 text-white" />
                </div>
                <h1 className="ml-2 text-xl font-semibold text-neutral-800 font-poppins">EduRoots</h1>
              </div>
            </div>
            
            {/* User info */}
            <div className="pt-5 pb-4 border-b border-neutral-200">
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-white font-medium">
                    {getInitials(user?.name || "")}
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-neutral-800">{user?.name}</p>
                  <p className="text-xs text-neutral-500">{formatUserRole(user?.role || "", user?.grades || null)}</p>
                </div>
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex-1 py-4 overflow-y-auto">
              <nav className="px-2 space-y-1">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <a 
                      className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                        location === item.href 
                          ? "bg-primary text-white" 
                          : "text-neutral-700 hover:bg-neutral-100"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.icon}
                      {item.label}
                    </a>
                  </Link>
                ))}
              </nav>
            </div>
            
            {/* Logout and Delete Account */}
            <div className="p-4 border-t border-neutral-200 space-y-2">
              <Button 
                variant="ghost" 
                className="flex items-center w-full px-3 py-2 text-sm font-medium text-neutral-700 rounded-md hover:bg-neutral-100"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="text-lg mr-3" />
                {logoutMutation.isPending ? "Logging out..." : "Log out"}
              </Button>
              <DeleteUserButton />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
