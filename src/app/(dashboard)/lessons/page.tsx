"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Plus, MoreVertical, Clock, Download, Share2, Loader2, Video } from "lucide-react";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export default function LessonsPage() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLessons();
  }, []);

  const fetchLessons = async () => {
    try {
      const res = await fetch("/api/lessons");
      const data = await res.json();
      setLessons(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lesson?")) return;
    try {
      const res = await fetch(`/api/lessons/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLessons(lessons.filter(l => l.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  return (
    <div className="space-y-8 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Lessons</h1>
          <p className="text-muted-foreground mt-2">View and manage your generated teaching videos.</p>
        </div>
        <Link href="/lessons/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Lesson
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {lessons.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-500 bg-muted/30 rounded-xl border border-dashed">
            <Video className="w-12 h-12 mb-4 opacity-20" />
            <p>No lessons created yet.</p>
          </div>
        )}
        
        {lessons.map((lesson) => {
          const video = lesson.videos?.[0]; // Assuming newest first based on how they might be sorted, or just grab first
          const isProcessing = video?.status === "processing" || video?.status === "queued" || lesson.status === "generating";
          const isCompleted = video?.status === "completed" || lesson.status === "ready";
          const isFailed = video?.status === "failed";
          
          return (
            <Card key={lesson.id} className="overflow-hidden flex flex-col group">
              <div className="aspect-video bg-muted relative flex items-center justify-center overflow-hidden border-b">
                {isProcessing ? (
                  <>
                    <div className="absolute inset-0 bg-slate-100 dark:bg-slate-900 animate-pulse"></div>
                    <div className="z-10 flex flex-col items-center text-primary">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-2" />
                      <span className="text-xs font-bold bg-background/80 px-2 py-1 rounded">Processing</span>
                    </div>
                  </>
                ) : (
                  <>
                    {video?.videoUrl ? (
                      <video src={video.videoUrl} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                    ) : (
                      <div className="absolute inset-0 bg-slate-900 flex">
                         <div className="w-1/3 border-r border-slate-700 bg-slate-800 flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center uppercase">
                               {lesson.title.charAt(0)}
                            </div>
                         </div>
                         <div className="w-2/3 flex items-center justify-center text-slate-400 p-4 text-center">
                            <span className="font-bold text-lg text-white">{lesson.title}</span>
                         </div>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                      <Link href={`/lessons/${lesson.id}/studio`}>
                        <Button size="icon" variant="secondary" className="rounded-full w-12 h-12 shadow-lg">
                          <Play className="h-6 w-6 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </>
                )}
              </div>
              <CardHeader className="pb-3 pt-4">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-lg leading-tight line-clamp-2">{lesson.title}</CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 shrink-0">
                        <MoreVertical className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {video?.videoUrl && (
                        <DropdownMenuItem asChild>
                          <a href={video.videoUrl} target="_blank" rel="noopener noreferrer"><Download className="w-4 h-4 mr-2"/> Download MP4</a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem><Share2 className="w-4 h-4 mr-2"/> Share Link</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(lesson.id)}>Delete Lesson</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="mt-auto pb-4">
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>{new Date(lesson.createdAt).toLocaleDateString()}</span>
                  {isCompleted ? (
                    <Badge variant="secondary" className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Ready</Badge>
                  ) : isProcessing ? (
                    <Badge variant="outline" className="border-primary text-primary animate-pulse">Processing</Badge>
                  ) : isFailed ? (
                    <Badge variant="destructive">Failed</Badge>
                  ) : (
                    <Badge variant="secondary">Draft</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
