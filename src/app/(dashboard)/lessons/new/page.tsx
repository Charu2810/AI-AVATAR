"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUp, Wand2, FileText, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function NewLessonPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showStructure, setShowStructure] = useState(false);
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [avatarId, setAvatarId] = useState("default");
  const [style, setStyle] = useState("simple");
  const [lessonPlan, setLessonPlan] = useState<any>(null);

  const router = useRouter();

  const handleAnalyze = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/analyze-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      const data = await res.json();
      if (data && data.sections) {
        setLessonPlan(data);
        localStorage.setItem("currentLessonPlan", JSON.stringify(data));
        if (!title) {
          setTitle(data.title || "");
        }
        setShowStructure(true);
      } else {
        alert("Failed to analyze material.");
      }
    } catch (e) {
      console.error(e);
      alert("Error analyzing material.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          avatarId: avatarId === "default" ? undefined : avatarId,
          style,
          lessonStructure: lessonPlan
        })
      });
      
      const data = await res.json();
      if (res.ok && data.id) {
        router.push(`/lessons/${data.id}/studio`);
      } else {
        alert("Failed to create lesson: " + (data.error || "Unknown error"));
      }
    } catch (e) {
      console.error(e);
      alert("Error creating lesson.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (showStructure) {
    return (
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Lesson Structure</h1>
            <p className="text-muted-foreground mt-2">Review and edit the AI-generated teaching plan.</p>
          </div>
          <Button size="lg" className="gap-2" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Script & Video"} 
            {!isGenerating && <Wand2 className="w-4 h-4" />}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>AI Generated Lesson Plan</CardTitle>
            <CardDescription>Based on "{lessonPlan?.title || "Your Material"}"</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(lessonPlan?.sections || []).map((section: any, idx: number) => (
              <div key={idx} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <Input defaultValue={section.title} className="font-semibold text-lg border-transparent hover:border-input focus-visible:border-input bg-transparent px-2 -ml-2 h-8" />
                  <Input defaultValue={section.concepts?.join(", ")} className="text-muted-foreground text-sm border-transparent hover:border-input focus-visible:border-input bg-transparent px-2 -ml-2 h-7 mt-1" />
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
            ))}
            
            <Button variant="outline" className="w-full mt-4 border-dashed">
              + Add Section
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pt-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create a New Lesson</h1>
        <p className="text-muted-foreground mt-2">Upload material to generate a teaching script and video.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Lesson Title</Label>
                <Input id="title" placeholder="e.g. Introduction to Neural Networks" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              
              <div className="space-y-2">
                <Label>Select Teacher (Avatar)</Label>
                <Select value={avatarId} onValueChange={setAvatarId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Avatar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default Teacher</SelectItem>
                    <SelectItem value="prof">Professor Smith</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Teaching Style</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner Friendly</SelectItem>
                    <SelectItem value="simple">Simple & Direct</SelectItem>
                    <SelectItem value="academic">Academic / University</SelectItem>
                    <SelectItem value="story">Storytelling</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Learning Material</CardTitle>
              <CardDescription>Provide the content you want the AI to teach.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="upload" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload">Upload File</TabsTrigger>
                  <TabsTrigger value="paste">Paste Text</TabsTrigger>
                </TabsList>
                
                <TabsContent value="upload" className="mt-4">
                  <div className="border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center space-y-4 hover:bg-muted/50 transition-colors cursor-pointer h-48">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <FileUp className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">Upload Document</h3>
                      <p className="text-xs text-muted-foreground mt-1">PDF, TXT, DOCX up to 20MB</p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="paste" className="mt-4">
                  <Textarea 
                    placeholder="Paste your article, notes, or documentation here..." 
                    className="min-h-[192px] resize-none"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t">
        <Button size="lg" onClick={handleAnalyze} disabled={isAnalyzing || !content.trim()} className="w-48">
          {isAnalyzing ? (
             <div className="flex items-center gap-2">
               <Wand2 className="w-4 h-4 animate-pulse" />
               Analyzing...
             </div>
          ) : (
            <div className="flex items-center gap-2">
              Analyze Material <ArrowRight className="w-4 h-4" />
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}
