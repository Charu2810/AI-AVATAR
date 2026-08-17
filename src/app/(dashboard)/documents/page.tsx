"use client";

import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Trash2, Search, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocs = async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      setDocuments(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        fetchDocs();
      }
    } catch (err) {
      console.error(err);
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
          <p className="text-muted-foreground mt-2">Upload PDFs, presentations, or text files to create lessons.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search documents..." className="pl-8 w-64" />
          </div>
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            onChange={handleFileUpload}
            accept=".txt,.md,.pdf,.docx"
          />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            {uploading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Upload Material
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
      ) : documents.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-lg border-2 border-dashed">
          <h2 className="text-xl font-semibold mb-2">No documents yet</h2>
          <p className="text-muted-foreground mb-6">Upload your first learning material to get started.</p>
          <Button onClick={() => fileInputRef.current?.click()}>
            <Plus className="mr-2 h-4 w-4" /> Upload File
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {documents.map((doc: any) => (
            <Card key={doc.id} className="overflow-hidden flex flex-col hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="aspect-[4/3] bg-muted/30 flex items-center justify-center p-6 border-b group-hover:bg-primary/5 transition-colors">
                <FileText className="w-16 h-16 text-muted-foreground/40 group-hover:text-primary/40 transition-colors" />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-base line-clamp-1" title={doc.fileName}>{doc.fileName}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">{(doc.size / 1024).toFixed(1)} KB</Badge>
                  {doc.topics && <Badge variant="secondary" className="text-xs line-clamp-1">{JSON.parse(doc.topics)[0]}</Badge>}
                </div>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground pb-4 mt-auto">
                Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
              </CardContent>
              <CardFooter className="flex justify-between border-t p-3 bg-muted/10 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" className="w-full mr-2">Create Lesson</Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 shrink-0">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
