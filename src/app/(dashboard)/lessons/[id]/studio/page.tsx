"use client";

import { useState, useEffect, use } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Play, Video as VideoIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function StudioPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();

  const [lesson, setLesson] = useState<any>(null);
  const [videoRecord, setVideoRecord] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetchLesson();
  }, [id]);

  const fetchLesson = async () => {
    try {
      const res = await fetch(`/api/lessons/${id}`);
      const data = await res.json();
      if (res.ok) {
        setLesson(data);
        if (data.videos && data.videos.length > 0) {
          setVideoRecord(data.videos[0]);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (videoRecord && (videoRecord.status === "processing" || videoRecord.status === "queued")) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`/api/ai/video-status?videoId=${videoRecord.id}`);
          if (res.ok) {
            const data = await res.json();
            setVideoRecord(data);
            if (data.status === "completed" || data.status === "failed") {
              clearInterval(intervalId);
            }
          }
        } catch (e) {
          console.error("Polling error", e);
        }
      }, 5000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [videoRecord]);

  const handleStartGeneration = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch(`/api/ai/generate-video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: id })
      });
      const data = await res.json();
      if (res.ok) {
        setVideoRecord(data);
      } else {
        alert("Failed to start generation: " + data.error);
      }
    } catch (e) {
      console.error(e);
      alert("Error starting video generation");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!lesson) {
    return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;
  }

  const isCompleted = videoRecord?.status === "completed";
  const isFailed = videoRecord?.status === "failed";
  const isProcessing = videoRecord?.status === "processing" || videoRecord?.status === "queued";

  return (
    <div className="max-w-5xl mx-auto space-y-8 pt-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Studio: {lesson.title}</h1>
        <p className="text-muted-foreground mt-2">Generate and preview your AI teaching video.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-video bg-black relative flex items-center justify-center">
              {isCompleted && videoRecord?.videoUrl ? (
                <video 
                  src={videoRecord.videoUrl} 
                  controls 
                  className="w-full h-full object-cover"
                />
              ) : isProcessing ? (
                <div className="flex flex-col items-center text-white">
                   <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
                   <p className="font-semibold">Generating your video...</p>
                   <p className="text-sm text-slate-400 mt-2">This may take a few minutes</p>
                </div>
              ) : isFailed ? (
                <div className="text-red-500 font-semibold">Video generation failed.</div>
              ) : (
                <div className="text-slate-500 flex flex-col items-center">
                  <VideoIcon className="w-16 h-16 mb-4 opacity-50" />
                  <p>Video not generated yet</p>
                </div>
              )}
            </div>
            
            <CardContent className="p-6">
               <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-lg">Status</h3>
                    <div className="mt-1">
                      {isCompleted ? (
                        <Badge className="bg-green-500">Ready</Badge>
                      ) : isProcessing ? (
                        <Badge variant="outline" className="text-primary border-primary animate-pulse">Processing</Badge>
                      ) : isFailed ? (
                        <Badge variant="destructive">Failed</Badge>
                      ) : (
                        <Badge variant="secondary">Not Started</Badge>
                      )}
                    </div>
                  </div>
                  {!videoRecord && (
                    <Button onClick={handleStartGeneration} disabled={isGenerating} size="lg">
                      {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                      Start Generation
                    </Button>
                  )}
               </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Script Segments</CardTitle>
              <CardDescription>The spoken text for this lesson.</CardDescription>
            </CardHeader>
            <CardContent className="max-h-[500px] overflow-y-auto space-y-4">
              {lesson.sections?.map((section: any) => (
                <div key={section.id} className="space-y-2">
                  <h4 className="font-semibold text-sm border-b pb-1">{section.title}</h4>
                  {section.segments?.map((segment: any) => (
                    <div key={segment.id} className="bg-muted p-3 rounded text-sm text-muted-foreground">
                      {segment.text}
                    </div>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
