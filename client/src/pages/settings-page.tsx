import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/use-auth";
import { GRADE_LEVELS } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Settings, User, Bell, Shield, Database, Edit2, Check, X } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditingGrades, setIsEditingGrades] = useState(false);
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedSchool, setEditedSchool] = useState("");
  const [editedSubject, setEditedSubject] = useState("");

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

  // Initialize editing state
  useEffect(() => {
    if (user) {
      setEditedName(user.name || "");
      setEditedSchool(user.school || "");
      setEditedSubject(user.department || "");
      setSelectedGrades(userGrades);
    }
  }, [user, userGrades]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name?: string; school?: string; department?: string }) => {
      const res = await apiRequest("PATCH", "/api/user/profile", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Profile updated",
        description: "Your profile information has been successfully updated.",
      });
      setIsEditingProfile(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update grades mutation
  const updateGradesMutation = useMutation({
    mutationFn: async (grades: string[]) => {
      const res = await apiRequest("PATCH", "/api/user/grades", { grades });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Grade assignments updated",
        description: "Your grade level assignments have been successfully updated.",
      });
      setIsEditingGrades(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle grade selection
  const handleGradeToggle = (grade: string) => {
    setSelectedGrades(prev => 
      prev.includes(grade) 
        ? prev.filter(g => g !== grade)
        : [...prev, grade]
    );
  };

  const handleSaveGrades = () => {
    if (selectedGrades.length === 0) {
      toast({
        title: "Select at least one grade",
        description: "You must be assigned to at least one grade level.",
        variant: "destructive",
      });
      return;
    }
    updateGradesMutation.mutate(selectedGrades);
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      name: editedName,
      school: editedSchool || undefined,
      department: editedSubject || undefined,
    });
  };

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
                          value={isEditingProfile ? editedName : (user?.name || '')}
                          onChange={(e) => setEditedName(e.target.value)}
                          placeholder="Enter your display name"
                          disabled={!isEditingProfile}
                          className={!isEditingProfile ? "bg-neutral-50" : ""}
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Role & Assignments</Label>
                          {user?.role === "teacher" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                console.log('Edit grades button clicked, current state:', isEditingGrades);
                                console.log('User grades:', userGrades);
                                if (!isEditingGrades) {
                                  // Initialize selected grades with current user grades when starting to edit
                                  setSelectedGrades(userGrades);
                                  console.log('Setting selectedGrades to:', userGrades);
                                }
                                setIsEditingGrades(!isEditingGrades);
                                console.log('New editing state will be:', !isEditingGrades);
                              }}
                              className="text-xs"
                            >
                              {isEditingGrades ? (
                                <>
                                  <X className="h-3 w-3 mr-1" />
                                  Cancel
                                </>
                              ) : (
                                <>
                                  <Edit2 className="h-3 w-3 mr-1" />
                                  Edit Grades
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                        
                        <div className="p-3 bg-neutral-50 border rounded-md">
                          <p className="font-medium text-neutral-900">{formatUserRole()}</p>
                          
                          {user?.role === "teacher" && (
                            <div className="mt-2">
                              <p className="text-sm text-neutral-600 mb-2">Grade Level Assignments:</p>
                              
                              {isEditingGrades ? (
                                <div className="space-y-3">
                                  <div className="mb-2">
                                    <p className="text-xs text-gray-500">Debug: selectedGrades = {JSON.stringify(selectedGrades)}</p>
                                    <button 
                                      onClick={() => {
                                        console.log('Test button clicked! Current selectedGrades:', selectedGrades);
                                        setSelectedGrades(['1', '2', '3']);
                                        console.log('Set selectedGrades to 1,2,3');
                                      }}
                                      className="text-xs bg-blue-100 px-2 py-1 rounded"
                                    >
                                      Test Button
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2">
                                    {GRADE_LEVELS.map((grade) => (
                                      <div key={grade} className="flex items-center space-x-2">
                                        <input
                                          type="checkbox"
                                          id={`grade-${grade}`}
                                          checked={selectedGrades.includes(grade)}
                                          onChange={(e) => {
                                            console.log('Grade toggle:', grade, 'checked:', e.target.checked, 'current selectedGrades:', selectedGrades);
                                            if (e.target.checked) {
                                              setSelectedGrades(prev => {
                                                const newGrades = [...prev, grade];
                                                console.log('Adding grade, new selectedGrades:', newGrades);
                                                return newGrades;
                                              });
                                            } else {
                                              setSelectedGrades(prev => {
                                                const newGrades = prev.filter(g => g !== grade);
                                                console.log('Removing grade, new selectedGrades:', newGrades);
                                                return newGrades;
                                              });
                                            }
                                          }}
                                          className="h-4 w-4 text-primary bg-white border-gray-300 rounded focus:ring-primary focus:ring-2"
                                        />
                                        <Label htmlFor={`grade-${grade}`} className="text-sm cursor-pointer">
                                          Grade {grade}
                                        </Label>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={handleSaveGrades}
                                      disabled={updateGradesMutation.isPending}
                                    >
                                      <Check className="h-3 w-3 mr-1" />
                                      Save Changes
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setIsEditingGrades(false);
                                        setSelectedGrades([...userGrades]); // Reset to original grades
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-1">
                                  {userGrades.map((grade: string) => (
                                    <Badge key={grade} variant="secondary" className="text-xs">
                                      Grade {grade}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                          
                          {user?.school && (
                            <div className="mt-2">
                              <p className="text-sm text-neutral-600">School: <span className="text-neutral-900">{user.school}</span></p>
                            </div>
                          )}
                          
                          {user?.department && (
                            <div className="mt-1">
                              <p className="text-sm text-neutral-600">Subject: <span className="text-neutral-900">{user.department}</span></p>
                            </div>
                          )}
                        </div>
                        
                        {user?.role === "administrator" && (
                          <p className="text-xs text-neutral-500">Administrators have access to all grade levels and subjects.</p>
                        )}
                      </div>
                      
                      {/* Additional Profile Fields */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="school">School</Label>
                          <Input 
                            id="school" 
                            value={isEditingProfile ? editedSchool : (user?.school || '')}
                            onChange={(e) => setEditedSchool(e.target.value)}
                            placeholder="Enter your school name"
                            disabled={!isEditingProfile}
                            className={!isEditingProfile ? "bg-neutral-50" : ""}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="subject">Subject</Label>
                          <Input 
                            id="subject" 
                            value={isEditingProfile ? editedSubject : (user?.department || '')}
                            onChange={(e) => setEditedSubject(e.target.value)}
                            placeholder="e.g., Mathematics, English"
                            disabled={!isEditingProfile}
                            className={!isEditingProfile ? "bg-neutral-50" : ""}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          if (isEditingProfile) {
                            handleSaveProfile();
                          } else {
                            setIsEditingProfile(true);
                          }
                        }}
                        disabled={updateProfileMutation.isPending}
                      >
                        {isEditingProfile ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Save Profile Changes
                          </>
                        ) : (
                          <>
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit Profile
                          </>
                        )}
                      </Button>
                      
                      {isEditingProfile && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setIsEditingProfile(false);
                            setEditedName(user?.name || "");
                            setEditedSchool(user?.school || "");
                            setEditedSubject(user?.department || "");
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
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