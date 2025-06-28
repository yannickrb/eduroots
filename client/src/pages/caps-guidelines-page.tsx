import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, GraduationCap, Target, Clock } from "lucide-react";

export default function CapsGuidelinesPage() {
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Get tab from URL parameters or hash
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    const hashTab = window.location.hash.replace('#', '');
    
    if (tabParam && ['overview', 'mathematics', 'english', 'sciences', 'assessment'].includes(tabParam)) {
      setActiveTab(tabParam);
    } else if (hashTab && ['overview', 'mathematics', 'english', 'sciences', 'assessment'].includes(hashTab)) {
      setActiveTab(hashTab);
    }
  }, [location]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto focus:outline-none md:pt-0 pt-16">
          <div className="py-6">
            <div className="px-4 mx-auto sm:px-6 md:px-8">
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-neutral-900 font-poppins">CAPS Curriculum Guidelines</h1>
                <p className="mt-1 text-sm text-neutral-600">Quick reference for South African Curriculum and Assessment Policy Statement</p>
              </div>
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="mathematics">Mathematics</TabsTrigger>
                  <TabsTrigger value="english">English</TabsTrigger>
                  <TabsTrigger value="sciences">Sciences</TabsTrigger>
                  <TabsTrigger value="assessment">Assessment</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <BookOpen className="mr-2 h-5 w-5" />
                          What is CAPS?
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-neutral-600 mb-4">
                          The Curriculum and Assessment Policy Statement (CAPS) is South Africa's national curriculum framework that outlines what learners should know and be able to do at the end of each grade.
                        </p>
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2">Foundation Phase</Badge>
                            <span className="text-sm">Grades R-3</span>
                          </div>
                          <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2">Intermediate Phase</Badge>
                            <span className="text-sm">Grades 4-6</span>
                          </div>
                          <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2">Senior Phase</Badge>
                            <span className="text-sm">Grades 7-9</span>
                          </div>
                          <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2">FET Phase</Badge>
                            <span className="text-sm">Grades 10-12</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Target className="mr-2 h-5 w-5" />
                          Key Principles
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm text-neutral-600">
                          <li>• <strong>Social transformation:</strong> Ensuring equitable education for all</li>
                          <li>• <strong>Active learning:</strong> Learner-centered, activity-based approach</li>
                          <li>• <strong>High knowledge standards:</strong> Rigorous academic achievement</li>
                          <li>• <strong>Progression:</strong> Clear learning pathways from grade to grade</li>
                          <li>• <strong>Human rights:</strong> Values of democracy, equality, and respect</li>
                          <li>• <strong>Inclusivity:</strong> Accommodating diverse learning needs</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Clock className="mr-2 h-5 w-5" />
                        Time Allocation Guidelines
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">Foundation Phase (Grades R-3)</h4>
                          <ul className="text-sm text-neutral-600 space-y-1">
                            <li>Home Language: 8-10 hours/week</li>
                            <li>First Additional Language: 2-3 hours/week</li>
                            <li>Mathematics: 7 hours/week</li>
                            <li>Life Skills: 6 hours/week</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Intermediate Phase (Grades 4-6)</h4>
                          <ul className="text-sm text-neutral-600 space-y-1">
                            <li>Home Language: 6 hours/week</li>
                            <li>First Additional Language: 5 hours/week</li>
                            <li>Mathematics: 6 hours/week</li>
                            <li>Natural Sciences: 3.5 hours/week</li>
                            <li>Social Sciences: 3 hours/week</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Senior Phase (Grades 7-9)</h4>
                          <ul className="text-sm text-neutral-600 space-y-1">
                            <li>Home Language: 5 hours/week</li>
                            <li>First Additional Language: 4 hours/week</li>
                            <li>Mathematics: 4.5 hours/week</li>
                            <li>Natural Sciences: 4 hours/week</li>
                            <li>Social Sciences: 3 hours/week</li>
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="english" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Language Skills Focus</CardTitle>
                        <CardDescription>Core competencies across all grades</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Listening and Speaking</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Oral communication skills</li>
                              <li>• Active listening techniques</li>
                              <li>• Presentation and discussion skills</li>
                              <li>• Critical evaluation of spoken texts</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Reading and Viewing</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Phonics and word recognition</li>
                              <li>• Reading comprehension strategies</li>
                              <li>• Literary appreciation</li>
                              <li>• Visual literacy skills</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Writing and Presenting</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Process writing approach</li>
                              <li>• Various text types and purposes</li>
                              <li>• Grammar and language structures</li>
                              <li>• Handwriting and presentation</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>Grade-Specific Expectations</CardTitle>
                        <CardDescription>Progressive skill development</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <Badge className="mb-2">Grades R-3</Badge>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Basic phonemic awareness</li>
                              <li>• Simple sentence construction</li>
                              <li>• Story telling and retelling</li>
                              <li>• Beginning reading skills</li>
                            </ul>
                          </div>
                          <div>
                            <Badge className="mb-2">Grades 4-6</Badge>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Reading fluency and comprehension</li>
                              <li>• Paragraph writing</li>
                              <li>• Research and information skills</li>
                              <li>• Creative and factual writing</li>
                            </ul>
                          </div>
                          <div>
                            <Badge className="mb-2">Grades 7-9</Badge>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Critical reading and analysis</li>
                              <li>• Essay writing and argumentation</li>
                              <li>• Media literacy</li>
                              <li>• Advanced grammar and vocabulary</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="mathematics" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Mathematical Content Areas</CardTitle>
                        <CardDescription>Core mathematical concepts</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Numbers, Operations and Relationships</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Number concept and counting</li>
                              <li>• Addition, subtraction, multiplication, division</li>
                              <li>• Fractions, decimals, and percentages</li>
                              <li>• Ratio and proportion</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Patterns, Functions and Algebra</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Number patterns and sequences</li>
                              <li>• Geometric patterns</li>
                              <li>• Input and output rules</li>
                              <li>• Algebraic expressions and equations</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Space and Shape (Geometry)</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• 2D and 3D shapes and objects</li>
                              <li>• Position and orientation</li>
                              <li>• Symmetry and transformations</li>
                              <li>• Properties of geometric figures</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Measurement</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Length, mass, capacity, time</li>
                              <li>• Perimeter and area</li>
                              <li>• Volume and surface area</li>
                              <li>• Scale and measurement accuracy</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Data Handling</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Collecting and organizing data</li>
                              <li>• Data representation (graphs, tables)</li>
                              <li>• Data analysis and interpretation</li>
                              <li>• Probability concepts</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>Mathematical Processes</CardTitle>
                        <CardDescription>Problem-solving and reasoning skills</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Problem Solving</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Understanding the problem</li>
                              <li>• Developing solution strategies</li>
                              <li>• Implementing and checking solutions</li>
                              <li>• Reflecting on the problem-solving process</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Mathematical Reasoning</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Making conjectures and hypotheses</li>
                              <li>• Investigating patterns and relationships</li>
                              <li>• Proving and justifying solutions</li>
                              <li>• Generalizing mathematical concepts</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Mathematical Communication</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Using mathematical language accurately</li>
                              <li>• Representing mathematical ideas</li>
                              <li>• Explaining mathematical thinking</li>
                              <li>• Listening to others' mathematical ideas</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Mathematical Connections</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Connecting mathematical concepts</li>
                              <li>• Applying mathematics to real-world contexts</li>
                              <li>• Integrating mathematics with other subjects</li>
                              <li>• Understanding mathematics as a unified whole</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="sciences" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Natural Sciences</CardTitle>
                        <CardDescription>Core science concepts and skills</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Life and Living</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Characteristics of living things</li>
                              <li>• Human body systems</li>
                              <li>• Plant and animal life cycles</li>
                              <li>• Ecosystems and biodiversity</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Matter and Materials</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Properties of materials</li>
                              <li>• States of matter</li>
                              <li>• Mixtures and solutions</li>
                              <li>• Chemical reactions</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Energy and Change</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Forms of energy</li>
                              <li>• Heat and temperature</li>
                              <li>• Sound and light</li>
                              <li>• Forces and motion</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>Social Sciences</CardTitle>
                        <CardDescription>Geography and History</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Geography</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Maps and directions</li>
                              <li>• Weather and climate</li>
                              <li>• Natural resources</li>
                              <li>• Human settlements</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">History</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• South African heritage</li>
                              <li>• Local community history</li>
                              <li>• Change and continuity</li>
                              <li>• Historical sources</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="assessment" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Assessment Principles</CardTitle>
                        <CardDescription>CAPS assessment guidelines</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Types of Assessment</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• <strong>Informal Assessment:</strong> Daily observations and feedback</li>
                              <li>• <strong>Formal Assessment:</strong> Tests, assignments, projects</li>
                              <li>• <strong>Systemic Assessment:</strong> External evaluations</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Assessment Methods</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Observation-based assessment</li>
                              <li>• Test and examination</li>
                              <li>• Practical demonstration</li>
                              <li>• Oral presentation</li>
                              <li>• Portfolio compilation</li>
                              <li>• Self and peer assessment</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>Recording and Reporting</CardTitle>
                        <CardDescription>Documentation requirements</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Assessment Frequency</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• <strong>Foundation Phase:</strong> Continuous assessment, no formal tests</li>
                              <li>• <strong>Intermediate Phase:</strong> 2 formal assessment tasks per term</li>
                              <li>• <strong>Senior Phase:</strong> 3-4 formal assessment tasks per term</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Reporting Requirements</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Quarterly progress reports</li>
                              <li>• Mid-year and end-of-year reports</li>
                              <li>• Parent-teacher conferences</li>
                              <li>• Learner portfolios</li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Support and Intervention</h4>
                            <ul className="text-sm text-neutral-600 space-y-1">
                              <li>• Early identification of learning barriers</li>
                              <li>• Differentiated assessment strategies</li>
                              <li>• Remedial support programs</li>
                              <li>• Enrichment opportunities</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}