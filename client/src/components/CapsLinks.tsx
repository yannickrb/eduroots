import { Card, CardContent } from "@/components/ui/card";
import { BookOpenIcon, FileText } from "lucide-react";
import { Link } from "wouter";

export default function CapsLinks() {
  const links = [
    {
      title: "Mathematics",
      phase: "Foundation Phase (Gr 1-3)",
      href: "/caps-guidelines",
      tab: "mathematics"
    },
    {
      title: "English",
      phase: "Intermediate Phase (Gr 4-6)",
      href: "/caps-guidelines",
      tab: "english"
    },
    {
      title: "Natural Sciences",
      phase: "Senior Phase (Gr 7-9)",
      href: "/caps-guidelines",
      tab: "sciences"
    },
    {
      title: "Life Sciences",
      phase: "FET Phase (Gr 10-12)",
      href: "/caps-guidelines",
      tab: "sciences"
    },
    {
      title: "Social Sciences",
      phase: "All Phases",
      href: "/caps-guidelines",
      tab: "sciences"
    },
    {
      title: "Assessment Guidelines",
      phase: "All Subjects",
      href: "/caps-guidelines",
      tab: "assessment"
    }
  ];
  
  return (
    <Card className="mt-8">
      <CardContent className="pt-6">
        <h2 className="text-lg font-medium text-neutral-900 font-poppins">CAPS Curriculum Quick Reference</h2>
        <p className="mt-1 text-sm text-neutral-600">Access curriculum documents and guidelines</p>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {links.map((link, index) => (
            <Link key={index} href={`${link.href}?tab=${link.tab}`}>
              <a className="flex items-center p-3 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors">
                <FileText className="text-xl text-primary mr-3" />
                <div>
                  <p className="text-sm font-medium text-neutral-800">{link.title}</p>
                  <p className="text-xs text-neutral-500">{link.phase}</p>
                </div>
              </a>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
