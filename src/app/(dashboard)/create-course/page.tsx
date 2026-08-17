"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, UploadCloud, FileText, Image as ImageIcon } from "lucide-react";

export default function CreateCoursePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      const response = await fetch("/api/quick-start", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create course");
      }

      // Redirect to the new teaching room
      router.push(`/lessons/${data.lessonId}/teach`);
    } catch (error) {
      console.error("Error creating course:", error);
      alert("Failed to create course. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create AI Teaching Course</h1>
        <p className="text-muted-foreground mt-2">
          Upload an avatar image and your lesson content. We will generate a complete teaching session.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Avatar Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                1. AI Avatar
              </CardTitle>
              <CardDescription>Upload a clear photo to create your teaching persona.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="avatarName">Teacher Name</Label>
                <Input id="avatarName" name="avatarName" placeholder="e.g., Professor Smith" required />
              </div>
              
              <div className="space-y-2">
                <Label>Avatar Photo</Label>
                <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors cursor-pointer relative overflow-hidden group">
                  <input 
                    type="file" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
                  ) : null}
                  <div className="relative z-20 flex flex-col items-center pointer-events-none">
                    <UploadCloud className="w-10 h-10 text-muted-foreground mb-4" />
                    <p className="font-medium text-sm">Drag & drop or click to upload</p>
                    <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, WebP up to 5MB</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lesson Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                2. Lesson Content
              </CardTitle>
              <CardDescription>Provide the material you want the avatar to teach.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="lessonTitle">Course Title</Label>
                <Input id="lessonTitle" name="lessonTitle" placeholder="e.g., Introduction to Quantum Physics" required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lessonContent">Lesson Text</Label>
                <Textarea 
                  id="lessonContent" 
                  name="lessonContent" 
                  placeholder="Paste your lesson content, article, or script here..." 
                  className="min-h-[200px]"
                  required
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex justify-end">
          <Button type="submit" size="lg" className="w-full md:w-auto min-w-[200px]" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Course...
              </>
            ) : (
              "Create & Start Teaching"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
