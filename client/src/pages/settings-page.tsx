import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { GRADE_LEVELS } from "@shared/schema";
import { Settings, User, Bell, Shield, Database } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();

  // Format user role with grades and subjects
  const formatUserRole = () => {
    if (!user) return "User";
    
    if (user.role === "administrator") {
      return "Administrator";
    }
    
    if (user.role === "teacher") {
      let roleString = "Teacher";
      
      if (user.grades) {
        try {
          const gradeArray = JSON.parse(user.grades);
          if (gradeArray && gradeArray.length > 0) {
            // Sort grades properly (R, 1, 2, ..., 12)
            const sortedGrades = gradeArray.sort((a: string, b: string) => {
              if (a === "R") return -1;
              if (b === "R") return 1;
              return parseInt(a) - parseInt(b);
            });
            
            // Format grade display
            if (sortedGrades.length === 1) {
              roleString = `Grade ${sortedGrades[0]} Teacher`;
            } else if (sortedGrades.length <= 3) {
              roleString = `Grade ${sortedGrades.join(", ")} Teacher`;
            } else {
              roleString = `Grade ${sortedGrades[0]}-${sortedGrades[sortedGrades.length - 1]} Teacher`;
            }
          }
        } catch (error) {
          console.error("Error parsing grades:", error);
        }
      }
      
      return roleString;
    }
    
    return user.role;
  };

  // Get user grades for display
  const getUserGrades = () => {
    if (!user || user.role !== "teacher" || !user.grades) return [];
    
    try {
      const gradeArray = JSON.parse(user.grades);
      return gradeArray.sort((a: string, b: string) => {
        if (a === "R") return -1;
        if (b === "R") return 1;
        return parseInt(a) - parseInt(b);
      });
    } catch (error) {
      console.error("Error parsing grades:", error);
      return [];
    }
  };

  const userGrades = getUserGrades();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto focus:outline-none md:pt-0 pt-16">
          <div className="py-6">
            <div className="px-4 mx-auto sm:px-6 md:px-8">
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-neutral-900 font-poppins">Settings</h1>
                <p className="mt-1 text-sm text-neutral-600">Manage your account preferences and application settings</p>
              </div>
              
              <div className="space-y-6">
                {/* Profile Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="mr-2 h-5 w-5" />
                      Profile Information
                    </CardTitle>
                    <CardDescription>
                      Update your personal information and account details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input 
                          id="username" 
                          value={user?.username || ''} 
                          disabled 
                          className="bg-neutral-50"
                        />
                        <p className="text-xs text-neutral-500">Username cannot be changed</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input 
                          id="name" 
                          value={user?.name || ''} 
                          placeholder="Enter your display name"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Role</Label>
                        <div className="p-3 bg-neutral-50 border rounded-md">
                          <p className="font-medium text-neutral-900">{formatUserRole()}</p>
                          
                          {user?.role === "teacher" && userGrades.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm text-neutral-600 mb-2">Assigned Grade Levels:</p>
                              <div className="flex flex-wrap gap-1">
                                {userGrades.map((grade) => (
                                  <Badge key={grade} variant="secondary" className="text-xs">
                                    Grade {grade}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {user?.school && (
                            <div className="mt-2">
                              <p className="text-sm text-neutral-600">School: <span className="text-neutral-900">{user.school}</span></p>
                            </div>
                          )}
                          
                          {user?.department && (
                            <div className="mt-1">
                              <p className="text-sm text-neutral-600">Department: <span className="text-neutral-900">{user.department}</span></p>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500">Role information is set during registration. Contact an administrator to modify your role or grade assignments.</p>
                      </div>
                    </div>
                    <Button>Save Changes</Button>
                  </CardContent>
                </Card>

                {/* Notification Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Bell className="mr-2 h-5 w-5" />
                      Notifications
                    </CardTitle>
                    <CardDescription>
                      Configure how you want to receive updates and alerts
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Resource Generation Complete</Label>
                        <p className="text-sm text-neutral-500">Get notified when AI finishes generating resources</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Weekly Resource Summary</Label>
                        <p className="text-sm text-neutral-500">Receive a summary of your created resources</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>CAPS Updates</Label>
                        <p className="text-sm text-neutral-500">Get notified about curriculum updates and changes</p>
                      </div>
                      <Switch />
                    </div>
                  </CardContent>
                </Card>

                {/* Application Preferences */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Settings className="mr-2 h-5 w-5" />
                      Application Preferences
                    </CardTitle>
                    <CardDescription>
                      Customize your EduRoots experience
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Auto-save Generated Resources</Label>
                        <p className="text-sm text-neutral-500">Automatically save resources when generated</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>High Quality Generation</Label>
                        <p className="text-sm text-neutral-500">Use advanced AI models for better resource quality</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Remember Chat History</Label>
                        <p className="text-sm text-neutral-500">Keep AI assistant conversation history</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </CardContent>
                </Card>

                {/* Privacy & Security */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="mr-2 h-5 w-5" />
                      Privacy & Security
                    </CardTitle>
                    <CardDescription>
                      Manage your privacy settings and account security
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Change Password</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input type="password" placeholder="Current password" />
                        <Input type="password" placeholder="New password" />
                      </div>
                      <Button variant="outline">Update Password</Button>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <Label>Download Your Data</Label>
                      <p className="text-sm text-neutral-500">Export all your generated resources and data</p>
                      <Button variant="outline">
                        <Database className="mr-2 h-4 w-4" />
                        Export Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}