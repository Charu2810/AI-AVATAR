"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Mic, Play, Trash2, Volume2, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function VoicesPage() {
  const [voices, setVoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVoices = async () => {
    try {
      const res = await fetch("/api/voices");
      const data = await res.json();
      
      const allVoices = [
        ...(data.local || []).map((v: any) => ({ ...v, source: 'local' })),
        ...(data.provider || []).map((v: any) => ({ ...v, source: 'heygen' }))
      ];
      setVoices(allVoices);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVoices();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Voice Studio</h1>
          <p className="text-muted-foreground mt-2">Manage AI voices and custom voice clones.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline">
            <Mic className="mr-2 h-4 w-4" />
            Record Voice
          </Button>
          <Button>
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload Audio
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
      ) : voices.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-lg border-2 border-dashed">
          <h2 className="text-xl font-semibold mb-2">No custom voices</h2>
          <p className="text-muted-foreground mb-6">Create a voice clone or select a provider voice.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {voices.map((voice: any, i) => (
            <Card key={voice.id || voice.voice_id || i} className="overflow-hidden flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Volume2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{voice.name}</CardTitle>
                      <CardDescription>{voice.source === 'heygen' ? 'HeyGen Provider' : 'Local Custom'}</CardDescription>
                    </div>
                  </div>
                  <Badge variant={voice.source === 'heygen' ? 'secondary' : 'default'}>
                    {voice.source === 'heygen' ? 'Provider' : 'Custom'}
                  </Badge>
                </div>
              </CardHeader>
              <CardFooter className="flex justify-between border-t p-4 mt-auto bg-muted/20">
                <Button variant="outline" size="sm" className="w-full mr-2">
                  <Play className="mr-2 h-4 w-4" /> Test Voice
                </Button>
                {voice.source === 'local' && (
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
