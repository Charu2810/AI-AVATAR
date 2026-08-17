import Link from "next/link";
import { 
  LayoutDashboard, 
  Users, 
  Video, 
  FileText, 
  Mic, 
  Presentation, 
  Settings, 
  GraduationCap
} from "lucide-react";

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-background pt-16 transition-transform sm:translate-x-0">
      <div className="h-full overflow-y-auto px-3 py-4">
        <ul className="space-y-2 font-medium">
          <li>
            <Link href="/dashboard" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <LayoutDashboard className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Dashboard</span>
            </Link>
          </li>
          <li>
            <Link href="/create-course" className="flex items-center rounded-lg p-2 text-foreground bg-primary/10 hover:bg-primary/20 text-primary font-medium group">
              <Video className="h-5 w-5 transition-colors text-primary" />
              <span className="ml-3">Quick Start Course</span>
            </Link>
          </li>
          <li>
            <Link href="/avatars" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <Users className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">My Avatars</span>
            </Link>
          </li>
          <li>
            <Link href="/lessons/new" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <GraduationCap className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Create Lesson</span>
            </Link>
          </li>
          <li>
            <Link href="/lessons" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <Video className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">My Lessons</span>
            </Link>
          </li>
          <li>
            <Link href="/documents" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <FileText className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Documents</span>
            </Link>
          </li>
          <li>
            <Link href="/voices" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <Mic className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Voice Studio</span>
            </Link>
          </li>
          <li>
            <Link href="/whiteboards" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <Presentation className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Whiteboards</span>
            </Link>
          </li>
        </ul>
        <ul className="mt-4 space-y-2 border-t pt-4 font-medium">
          <li>
            <Link href="/settings" className="flex items-center rounded-lg p-2 text-foreground hover:bg-muted group">
              <Settings className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className="ml-3">Settings</span>
            </Link>
          </li>
        </ul>
      </div>
    </aside>
  );
}
