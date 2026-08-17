"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, CheckCircle2, XCircle } from "lucide-react";

export default function SettingsPage() {
  const [geminiStatus, setGeminiStatus] = useState<any>(null);
  const [heygenStatus, setHeygenStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const checkStatus = async () => {
    setLoading(true);
    try {
      const [geminiRes, heygenRes] = await Promise.all([
        fetch("/api/ai/gemini/status"),
        fetch("/api/ai/heygen/status")
      ]);
      setGeminiStatus(await geminiRes.json());
      setHeygenStatus(await heygenRes.json());
    } catch (e) {
      console.error("Failed to check status", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings & Providers</h1>
        <p className="text-muted-foreground mt-2">Manage your API connections and system status.</p>
      </div>

      <div className="flex justify-end">
        <Button onClick={checkStatus} disabled={loading} variant="outline">
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Status
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Gemini Settings */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Google Gemini AI</CardTitle>
                <CardDescription>Powers material analysis and script generation.</CardDescription>
              </div>
              {geminiStatus ? (
                geminiStatus.connected ? (
                  <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-0"><CheckCircle2 className="w-3 h-3 mr-1"/> Connected</Badge>
                ) : (
                  <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1"/> Error</Badge>
                )
              ) : (
                <Badge variant="outline">Checking...</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm">
              <span className="font-semibold">Configuration: </span> 
              {geminiStatus?.configured ? "API Key Present" : "Missing API Key"}
            </div>
            <div className="text-sm">
              <span className="font-semibold">Model: </span> 
              {geminiStatus?.model || "Unknown"}
            </div>
            {geminiStatus?.message && (
              <div className="text-sm bg-muted/50 p-3 rounded-md mt-2">
                {geminiStatus.message}
              </div>
            )}
          </CardContent>
        </Card>

        {/* HeyGen Settings */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>HeyGen AI</CardTitle>
                <CardDescription>Powers talking animated avatars and voices.</CardDescription>
              </div>
              {heygenStatus ? (
                heygenStatus.connected ? (
                  <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-0"><CheckCircle2 className="w-3 h-3 mr-1"/> Connected</Badge>
                ) : (
                  <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1"/> Error</Badge>
                )
              ) : (
                <Badge variant="outline">Checking...</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm">
              <span className="font-semibold">Configuration: </span> 
              {heygenStatus?.configured ? "API Key Present" : "Missing API Key"}
            </div>
            {heygenStatus?.message && (
              <div className="text-sm bg-muted/50 p-3 rounded-md mt-2">
                {heygenStatus.message}
              </div>
            )}
            {!heygenStatus?.connected && (
              <div className="text-xs text-muted-foreground mt-2">
                If HeyGen is not connected, the platform will use Mock/Demo storage.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
