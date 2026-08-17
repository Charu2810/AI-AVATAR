import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Plus, Upload, Video } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Good morning, Charu 👋</h1>
        <p className="text-muted-foreground mt-2">Here's an overview of your teaching platform.</p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/create-course">
          <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Quick Start Course</CardTitle>
              <Plus className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Create avatar and lesson instantly.</p>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/lessons/new">
          <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Create Lesson</CardTitle>
              <Video className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Turn a document into a video lesson.</p>
            </CardContent>
          </Card>
        </Link>
        
        <Card className="hover:border-primary transition-colors cursor-pointer group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium">Upload Document</CardTitle>
            <Upload className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Add new learning materials.</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Lessons */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Recent Lessons</h2>
          <Button variant="outline">View All</Button>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Mock Lesson Card 1 */}
          <Card className="overflow-hidden flex flex-col">
            <div className="aspect-video bg-muted relative flex items-center justify-center group">
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" variant="secondary" className="rounded-full w-12 h-12">
                  <Play className="h-6 w-6" />
                </Button>
              </div>
              <Video className="h-10 w-10 text-muted-foreground/50" />
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                08:32
              </div>
            </div>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Introduction to Neural Networks</CardTitle>
              <CardDescription>Created just now</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                  C
                </div>
                <span className="text-sm text-muted-foreground">Default Avatar</span>
              </div>
            </CardContent>
          </Card>

          {/* Mock Lesson Card 2 */}
          <Card className="overflow-hidden flex flex-col">
            <div className="aspect-video bg-muted relative flex items-center justify-center group">
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" variant="secondary" className="rounded-full w-12 h-12">
                  <Play className="h-6 w-6" />
                </Button>
              </div>
              <Video className="h-10 w-10 text-muted-foreground/50" />
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                12:45
              </div>
            </div>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Photosynthesis Explained</CardTitle>
              <CardDescription>Created 2 days ago</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                  S
                </div>
                <span className="text-sm text-muted-foreground">Science Avatar</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
