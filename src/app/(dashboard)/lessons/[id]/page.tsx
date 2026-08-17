"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, FileText, CheckCircle2, MessageSquare, Plus, Video, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function LessonStudioPage() {
  const params = useParams();
  const lessonId = params.id as string;
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string>("");

  const [generatingScriptFor, setGeneratingScriptFor] = useState<string>("");
  const [generatingWhiteboardFor, setGeneratingWhiteboardFor] = useState<string>("");
  const [generatingVideoFor, setGeneratingVideoFor] = useState<string>("");

  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  const fetchLesson = async () => {
    try {
      const res = await fetch(`/api/lessons/${lessonId}`);
      if (res.ok) {
        const data = await res.json();
        setLesson(data);
        if (data.sections?.length > 0 && !activeSectionId) {
          setActiveSectionId(data.sections[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLesson();
  }, [lessonId]);

  const generateScript = async (sectionId: string) => {
    setGeneratingScriptFor(sectionId);
    try {
      await fetch(`/api/lessons/${lessonId}/generate-script`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionId })
      });
      await fetchLesson();
    } catch (e) {
      console.error(e);
    }
    setGeneratingScriptFor("");
  };

  const generateWhiteboard = async (sectionId: string) => {
    setGeneratingWhiteboardFor(sectionId);
    try {
      await fetch(`/api/lessons/${lessonId}/generate-whiteboard`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionId })
      });
      await fetchLesson();
    } catch (e) {
      console.error(e);
    }
    setGeneratingWhiteboardFor("");
  };

  const generateVideo = async (sectionId: string) => {
    setGeneratingVideoFor(sectionId);
    try {
      await fetch(`/api/lessons/${lessonId}/generate-video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionId })
      });
      await fetchLesson();
    } catch (e) {
      console.error(e);
    }
    setGeneratingVideoFor("");
  };

  if (loading) return <div className="p-12 text-center animate-pulse">Loading Studio...</div>;
  if (!lesson) return <div className="p-12 text-center text-red-500">Lesson not found</div>;

  const activeSection = lesson.sections?.find((s: any) => s.id === activeSectionId);

  return (
    <div className="space-y-6 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex justify-between items-start shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
          <div className="flex gap-2 mt-2">
            <Badge variant="outline">{lesson.difficulty}</Badge>
            <Badge variant="outline">{lesson.style}</Badge>
            {lesson.avatar && <Badge variant="secondary">Avatar: {lesson.avatar.name}</Badge>}
          </div>
        </div>
        <Button>
          <Play className="mr-2 h-4 w-4" /> Play Full Course
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Left Sidebar - Outline */}
        <div className="col-span-3 border rounded-lg bg-card overflow-hidden flex flex-col">
          <div className="p-4 border-b font-semibold bg-muted/20">Lesson Outline</div>
          <div className="flex-1 p-2 overflow-y-auto">
            <div className="space-y-1">
              {lesson.sections?.map((section: any, i: number) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSectionId(section.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-start gap-2 ${
                    activeSectionId === section.id 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <div className="mt-0.5">{i + 1}.</div>
                  <div className="flex-1">{section.title}</div>
                  {section.segments?.length > 0 && <CheckCircle2 className="w-3 h-3 mt-1 text-green-500" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Area - Script & Whiteboard Editor */}
        <div className="col-span-6 border rounded-lg bg-card flex flex-col overflow-hidden">
          <Tabs defaultValue="script" className="flex flex-col h-full">
            <div className="border-b px-4 py-2 bg-muted/20 flex justify-between items-center shrink-0">
              <TabsList>
                <TabsTrigger value="script"><FileText className="w-4 h-4 mr-2"/> Script</TabsTrigger>
                <TabsTrigger value="whiteboard"><ImageIcon className="w-4 h-4 mr-2"/> Whiteboard</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  disabled={!!generatingVideoFor || !activeSection?.segments?.length}
                  onClick={() => generateVideo(activeSection.id)}
                >
                  {generatingVideoFor === activeSection?.id ? (
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary mr-2"></div>
                  ) : (
                    <Video className="w-4 h-4 mr-2" />
                  )}
                  Generate Video
                </Button>
              </div>
            </div>

            <TabsContent value="script" className="flex-1 p-0 m-0 overflow-y-auto">
              <div className="p-6 space-y-6">
                {!activeSection?.segments || activeSection.segments.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-4">No script generated for this section yet.</p>
                    <Button 
                      onClick={() => generateScript(activeSection.id)}
                      disabled={generatingScriptFor === activeSection.id}
                    >
                      {generatingScriptFor === activeSection.id ? "Generating with Gemini..." : "Generate Teaching Script"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeSection.segments.map((seg: any) => (
                      <Card key={seg.id} className="relative group">
                        <CardContent className="p-4 text-sm leading-relaxed">
                          {seg.text}
                        </CardContent>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          <Button size="icon" variant="secondary" className="h-6 w-6"><Plus className="w-3 h-3"/></Button>
                        </div>
                      </Card>
                    ))}
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => generateScript(activeSection.id)}>Regenerate Script</Button>
                      <Button onClick={() => generateWhiteboard(activeSection.id)} disabled={generatingWhiteboardFor === activeSection.id}>
                        {generatingWhiteboardFor === activeSection.id ? "Planning..." : "Next: Plan Whiteboard"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="whiteboard" className="flex-1 p-0 m-0 overflow-y-auto">
               <div className="p-6 space-y-6">
                {!activeSection?.segments?.[0]?.scenes || activeSection.segments[0].scenes.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-4">No whiteboard plan exists for this section.</p>
                    <Button 
                      onClick={() => generateWhiteboard(activeSection.id)}
                      disabled={generatingWhiteboardFor === activeSection.id || !activeSection?.segments?.length}
                    >
                      {generatingWhiteboardFor === activeSection.id ? "Analyzing script..." : "Generate Whiteboard Plan"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {activeSection.segments.map((seg: any) => (
                      <div key={seg.id} className="space-y-2">
                        <div className="text-xs text-muted-foreground italic border-l-2 border-primary pl-2">{seg.text}</div>
                        <div className="grid grid-cols-2 gap-2">
                           {seg.scenes.map((scene: any) => {
                             const elements = JSON.parse(scene.elements || "[]");
                             return (
                               <Card key={scene.id} className="bg-muted/10">
                                 <CardContent className="p-3 text-sm">
                                   <div className="font-medium text-xs mb-1 text-primary">0:{scene.startTime} - 0:{scene.endTime}s</div>
                                   <ul className="list-disc pl-4 space-y-1">
                                      {elements.map((el: any, i: number) => (
                                        <li key={i}><span className="font-medium">[{el.type}]</span> {el.text}</li>
                                      ))}
                                   </ul>
                                 </CardContent>
                               </Card>
                             )
                           })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
               </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Area - AI Teacher Chat */}
        <div className="col-span-3 border rounded-lg bg-card flex flex-col overflow-hidden">
          <div className="p-4 border-b font-semibold bg-muted/20 flex items-center">
            <MessageSquare className="w-4 h-4 mr-2" /> Ask AI Teacher
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg text-sm rounded-tl-none">
                Hello! I'm your AI Teacher. Based on the material "{lesson.title}", what would you like me to explain further?
              </div>
              {chatHistory.map((msg, i) => (
                <div key={i} className={`p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground ml-4 rounded-tr-none' : 'bg-muted mr-4 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 border-t bg-muted/10">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); /* Mock submission */ }}>
              <Input placeholder="Type your question..." value={chatInput} onChange={e => setChatInput(e.target.value)} className="h-8 text-sm" />
              <Button type="submit" size="sm" className="h-8">Ask</Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
