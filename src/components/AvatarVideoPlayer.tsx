"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AvatarVideoPlayerProps {
  avatarImageUrl: string | null;
  videoUrl?: string | null;
  teacherName: string;
  isSpeaking: boolean;
}

export function AvatarVideoPlayer({ avatarImageUrl, videoUrl, teacherName, isSpeaking }: AvatarVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-play/pause based on isSpeaking prop if using a video
  useEffect(() => {
    if (videoRef.current) {
      if (isSpeaking && !isPlaying) {
        videoRef.current.play().catch(e => console.log("Auto-play prevented", e));
        setIsPlaying(true);
      } else if (!isSpeaking && isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isSpeaking, isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(e => console.log("Play prevented", e));
      }
      setIsPlaying(!isPlaying);
    } else {
       // Toggle mock playing state if no video element
       setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  };

  return (
    <div className="relative w-full aspect-[3/4] bg-zinc-900 rounded-xl overflow-hidden shadow-2xl border-4 border-zinc-800 flex flex-col group">
      
      {/* Name Badge */}
      <div className="absolute top-4 left-4 z-20">
        <Badge variant="secondary" className="bg-black/50 text-white backdrop-blur-md border-0">
          {teacherName}
        </Badge>
      </div>

      {/* Live/Speaking Indicator */}
      <div className="absolute top-4 right-4 z-20">
        {isSpeaking ? (
          <div className="flex items-center gap-2 bg-red-500/20 text-red-500 px-2 py-1 rounded-md backdrop-blur-md text-xs font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            Live
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-zinc-500/20 text-zinc-400 px-2 py-1 rounded-md backdrop-blur-md text-xs font-bold uppercase tracking-widest">
            Idle
          </div>
        )}
      </div>

      {/* Media Player */}
      <div className="flex-1 relative">
        {videoUrl ? (
          <video 
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-cover"
            loop
            muted={isMuted}
            playsInline
          />
        ) : (
          <div className="w-full h-full relative">
            {avatarImageUrl ? (
               // eslint-disable-next-line @next/next/no-img-element
               <img 
                 src={avatarImageUrl} 
                 alt={teacherName} 
                 className={`w-full h-full object-cover transition-all duration-300 ${isSpeaking ? 'scale-105 animate-[pulse_2s_ease-in-out_infinite]' : 'scale-100'}`}
               />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
                No Avatar Image
              </div>
            )}
            
            {/* Mock speaking animation overlay */}
            {isSpeaking && !videoUrl && (
              <div className="absolute inset-0 bg-black/10 flex items-end justify-center pb-12 pointer-events-none">
                 <div className="flex gap-1 items-end h-8">
                    <div className="w-2 bg-white/70 rounded-full animate-[bounce_1s_infinite]"></div>
                    <div className="w-2 bg-white/70 rounded-full animate-[bounce_1s_infinite_0.2s]"></div>
                    <div className="w-2 bg-white/70 rounded-full animate-[bounce_1s_infinite_0.4s]"></div>
                    <div className="w-2 bg-white/70 rounded-full animate-[bounce_1s_infinite_0.6s]"></div>
                 </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls Overlay (appears on hover) */}
      <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between z-20">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-8 w-8" onClick={togglePlay}>
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </Button>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-8 w-8" onClick={toggleMute}>
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}
