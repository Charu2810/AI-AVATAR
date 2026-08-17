"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Video, Type, Image as ImageIcon, Sparkles, Play, LayoutTemplate, Share2, Download, ArrowRight, Loader2 } from "lucide-react";

export default function LessonStudioPage() {
  const [activeSection, setActiveSection] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [lessonPlan, setLessonPlan] = useState<any>(null);
  const [scriptSegments, setScriptSegments] = useState<any[]>([]);
  const [whiteboardScenes, setWhiteboardScenes] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const stored = localStorage.getItem("currentLessonPlan");
      if (stored) {
        const plan = JSON.parse(stored);
        setLessonPlan(plan);
        await generateAll(plan);
      } else {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const generateAll = async (plan: any) => {
    setIsLoading(true);
    try {
      const newSegments: any[] = [];
      // Generate scripts for each section sequentially or in parallel
      for (const section of plan.sections) {
        const res = await fetch("/api/ai/generate-script", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lessonStructure: plan, sectionId: section.id })
        });
        const data = await res.json();
        if (data.segments) {
          // Flatten segments and add section title for UI reference
          data.segments.forEach((seg: any) => {
            seg.sectionTitle = section.title;
            newSegments.push(seg);
          });
        }
      }
      setScriptSegments(newSegments);

      // Now generate whiteboard plan from segments
      if (newSegments.length > 0) {
        const wbRes = await fetch("/api/ai/generate-whiteboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scriptSegments: newSegments })
        });
        const wbData = await wbRes.json();
        if (wbData.scenes) {
          setWhiteboardScenes(wbData.scenes);
        }
      }
    } catch (error) {
      console.error("Error generating studio content", error);
    }
    setIsLoading(false);
  };


  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lesson Studio: {lessonPlan?.title || "Untitled Lesson"}</h1>
          <p className="text-sm text-muted-foreground mt-1">Review the AI script and whiteboard scenes before final rendering.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <LayoutTemplate className="w-4 h-4" /> Save Draft
          </Button>
          <Button className="gap-2" onClick={() => setIsGenerating(true)}>
            <Video className="w-4 h-4" /> Render Final Video
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Left Column: Script Editor */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
          <Card className="flex-1 flex flex-col overflow-hidden">
            <CardHeader className="py-4 border-b">
              <CardTitle className="text-lg flex items-center justify-between">
                Teaching Script
                <Button variant="ghost" size="sm" className="h-8 text-primary">
                  <Sparkles className="w-4 h-4 mr-2" /> Auto-Improve
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoading ? (
                 <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                   <Loader2 className="w-8 h-8 animate-spin" />
                   Generating AI Teaching Script...
                 </div>
              ) : scriptSegments.map((segment, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 border rounded-xl transition-all cursor-pointer ${activeSection === idx ? 'ring-2 ring-primary border-transparent shadow-sm' : 'hover:border-primary/50'}`}
                  onClick={() => setActiveSection(idx)}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium text-sm text-muted-foreground">Scene {idx + 1}: {segment.sectionTitle || segment.purpose}</h3>
                    <span className="text-xs bg-muted px-2 py-1 rounded">~{segment.estimatedDurationSeconds}s</span>
                  </div>
                  <Textarea 
                    defaultValue={segment.text} 
                    className="min-h-[100px] resize-none border-transparent hover:border-input focus-visible:border-input bg-transparent -mx-3 w-[calc(100%+24px)]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Preview & Whiteboard */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          
          {/* Main Video/Whiteboard Layout Preview */}
          <Card className="flex-none overflow-hidden bg-muted/30">
            <div className="aspect-video relative flex">
              {/* Avatar Split */}
              <div className="w-1/3 bg-background border-r relative flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10" />
                <div className="text-muted-foreground/50 flex flex-col items-center z-20">
                   <div className="w-20 h-20 rounded-full bg-primary/20 mb-2 flex items-center justify-center text-primary font-bold text-2xl">C</div>
                   <span className="text-xs">Avatar Feed</span>
                </div>
                <div className="absolute bottom-4 left-4 z-20 text-xs font-medium px-2 py-1 bg-background/80 rounded shadow-sm border">
                  00:00 / 08:32
                </div>
              </div>
              
              {/* Whiteboard Split */}
              <div className="w-2/3 bg-white dark:bg-zinc-950 relative p-6 flex flex-col items-center justify-center border-l">
                {isLoading ? (
                  <div className="text-muted-foreground animate-pulse">Generating Scene...</div>
                ) : (
                  <div className="text-center w-full">
                    {whiteboardScenes[activeSection] ? (
                      whiteboardScenes[activeSection].elements.map((el: any, i: number) => {
                        if (el.type === "title" || el.type === "heading") {
                          return <h2 key={i} className="text-4xl font-extrabold text-slate-800 dark:text-slate-100 mb-4">{el.text}</h2>;
                        }
                        return <p key={i} className="text-xl text-slate-500 dark:text-slate-400 my-2">{el.text}</p>;
                      })
                    ) : (
                      <div className="text-muted-foreground">No whiteboard scene for this segment.</div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Overlay Play Button */}
              <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-30 cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 ml-1" />
                </div>
              </div>
            </div>
          </Card>

          {/* Whiteboard Editor Tools */}
          <Card className="flex-1 overflow-hidden flex flex-col">
            <CardHeader className="py-3 border-b px-4">
              <Tabs defaultValue="elements" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="elements">Whiteboard Elements</TabsTrigger>
                  <TabsTrigger value="settings">Scene Settings</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="p-4 overflow-y-auto flex-1">
               <div className="space-y-4">
                 <div className="grid grid-cols-4 gap-2">
                   <Button variant="outline" className="h-20 flex-col gap-2"><Type className="w-5 h-5"/> Text</Button>
                   <Button variant="outline" className="h-20 flex-col gap-2"><ImageIcon className="w-5 h-5"/> Image</Button>
                   <Button variant="outline" className="h-20 flex-col gap-2"><ArrowRight className="w-5 h-5"/> Arrow</Button>
                   <Button variant="outline" className="h-20 flex-col gap-2"><Sparkles className="w-5 h-5"/> AI Gen</Button>
                 </div>
                 
                 <div className="bg-primary/5 border rounded-lg p-4 text-sm mt-4">
                    <p className="font-medium text-primary flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4" /> AI Synchronized
                    </p>
                    <p className="text-muted-foreground">The whiteboard items shown here are automatically synced to appear exactly when the avatar speaks the corresponding text in Scene {activeSection + 1}.</p>
                 </div>
               </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {isGenerating && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="w-full max-w-md p-6 border-2 shadow-2xl">
            <div className="text-center space-y-6">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <div>
                <h3 className="text-xl font-bold">Rendering Video</h3>
                <p className="text-muted-foreground text-sm mt-2">Synthesizing voice, animating avatar, and rendering whiteboard scenes...</p>
              </div>
              <div className="space-y-2 text-left">
                 <div className="flex items-center gap-2 text-sm text-green-600"><Sparkles className="w-4 h-4"/> Script Finalized</div>
                 <div className="flex items-center gap-2 text-sm text-green-600"><Type className="w-4 h-4"/> Whiteboard Generated</div>
                 <div className="flex items-center gap-2 text-sm font-medium"><Play className="w-4 h-4 animate-pulse text-primary"/> Rendering Audio (45%)</div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setIsGenerating(false)}>Run in Background</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
