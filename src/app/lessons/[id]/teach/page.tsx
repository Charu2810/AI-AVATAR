"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Whiteboard } from "@/components/Whiteboard";
import { AvatarVideoPlayer } from "@/components/AvatarVideoPlayer";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";

interface TeachPageProps {
  params: Promise<{ id: string }>;
}

export default function TeachPage({ params }: TeachPageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Presentation State
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const res = await fetch(`/api/lessons/${resolvedParams.id}`);
        if (res.ok) {
          const data = await res.json();
          setLesson(data);
        }
      } catch (err) {
        console.error("Failed to fetch lesson", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLesson();
  }, [resolvedParams.id]);

  // Start speaking when component first loads its sections
  useEffect(() => {
    if (lesson?.sections && lesson.sections.length > 0) {
       const firstText = lesson.sections[0].segments[0]?.text || "Let's begin the lesson.";
       triggerSpeech(firstText);
    }
    
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.sections?.length]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Lesson...</div>;
  }

  if (!lesson) {
    return <div className="min-h-screen flex items-center justify-center">Lesson not found.</div>;
  }

  const sections = lesson.sections || [];
  const currentSection = sections[currentSectionIndex];
  const segments = currentSection?.segments || [];
  const currentSegment = segments[currentSegmentIndex];
  
  const concepts = currentSection?.concepts ? JSON.parse(currentSection.concepts) : [];

  const handleNext = () => {
    if (currentSegmentIndex < segments.length - 1) {
      const nextIdx = currentSegmentIndex + 1;
      setCurrentSegmentIndex(nextIdx);
      triggerSpeech(segments[nextIdx].text);
    } else if (currentSectionIndex < sections.length - 1) {
      const nextSec = currentSectionIndex + 1;
      setCurrentSectionIndex(nextSec);
      setCurrentSegmentIndex(0);
      triggerSpeech(sections[nextSec].segments[0]?.text || "Moving to next section");
    }
  };

  const handlePrev = () => {
    if (currentSegmentIndex > 0) {
      const prevIdx = currentSegmentIndex - 1;
      setCurrentSegmentIndex(prevIdx);
      triggerSpeech(segments[prevIdx].text);
    } else if (currentSectionIndex > 0) {
      const prevSec = currentSectionIndex - 1;
      setCurrentSectionIndex(prevSec);
      const prevSegs = sections[prevSec].segments || [];
      const prevIdx = Math.max(0, prevSegs.length - 1);
      setCurrentSegmentIndex(prevIdx);
      triggerSpeech(prevSegs[prevIdx]?.text || "Previous section");
    }
  };

  const triggerSpeech = (text: string) => {
    setIsSpeaking(true);
    
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95; // Slightly slower, better for teaching
      
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback if TTS not supported
      setTimeout(() => setIsSpeaking(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-bold text-xl text-slate-800">{lesson.title}</h1>
            <p className="text-sm text-slate-500">
              Section {currentSectionIndex + 1} of {sections.length} • {currentSection?.title}
            </p>
          </div>
        </div>
        
        {/* Progress Controls */}
        <div className="flex items-center gap-3">
           <Button variant="outline" onClick={handlePrev} disabled={currentSectionIndex === 0 && currentSegmentIndex === 0}>
             <ChevronLeft className="w-4 h-4 mr-1" /> Previous
           </Button>
           <Button onClick={handleNext} disabled={currentSectionIndex === sections.length - 1 && currentSegmentIndex === segments.length - 1}>
             Next <ChevronRight className="w-4 h-4 ml-1" />
           </Button>
        </div>
      </header>

      {/* Main Teaching Area */}
      <main className="flex-1 p-6 flex flex-col lg:flex-row gap-6 max-w-[1600px] mx-auto w-full">
        
        {/* Left: Whiteboard (takes up most space) */}
        <div className="flex-1 min-w-0">
           <Whiteboard 
             sectionTitle={currentSection?.title || ""}
             concepts={concepts}
             currentText={currentSegment?.text || ""}
           />
        </div>

        {/* Right: Avatar & Sidebar */}
        <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-6">
           {/* Avatar Video */}
           <div className="sticky top-[100px]">
             <AvatarVideoPlayer 
               avatarImageUrl={lesson.avatar?.imageUrl}
               videoUrl={lesson.videos?.[0]?.videoUrl} // Use generated video if available
               teacherName={lesson.avatar?.name || "Teacher"}
               isSpeaking={isSpeaking}
             />

             {/* Script Teleprompter (Optional tool for user to see what's being said) */}
             <div className="mt-6 bg-white rounded-xl border p-5 shadow-sm">
               <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Teleprompter</h3>
               <div className="text-slate-700 text-lg leading-relaxed h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                 {currentSegment?.text}
               </div>
             </div>
           </div>
        </div>

      </main>
    </div>
  );
}
