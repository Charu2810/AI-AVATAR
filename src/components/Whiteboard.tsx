"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { PenLine } from "lucide-react";

interface WhiteboardProps {
  sectionTitle: string;
  concepts: string[];
  currentText: string;
}

export function Whiteboard({ sectionTitle, concepts, currentText }: WhiteboardProps) {
  const [displayedText, setDisplayedText] = useState("");

  // Simple typewriter effect for the current text to make it feel "dynamic"
  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      if (i < currentText.length) {
        setDisplayedText((prev) => prev + currentText.charAt(i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 20); // ms per character

    return () => clearInterval(interval);
  }, [currentText]);

  return (
    <Card className="w-full h-full min-h-[60vh] bg-white border-4 border-gray-200 shadow-xl overflow-hidden relative">
      {/* Whiteboard frame/texture */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-b from-gray-200 to-transparent"></div>
      <div className="absolute bottom-0 left-0 w-full h-8 bg-gray-100 flex items-center px-4 border-t">
         <div className="flex gap-2">
            <div className="w-16 h-3 bg-red-400 rounded-sm shadow-sm rotate-2 opacity-80"></div>
            <div className="w-16 h-3 bg-blue-400 rounded-sm shadow-sm -rotate-1 opacity-80"></div>
            <div className="w-20 h-4 bg-gray-800 rounded-sm shadow-sm opacity-90 ml-4"></div> {/* Eraser */}
         </div>
      </div>

      <CardContent className="p-8 h-full flex flex-col pt-12 pb-16 relative z-10">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 pb-4 border-b-2 border-gray-100 border-dashed">
          <PenLine className="w-8 h-8 text-blue-600 opacity-70" />
          <h2 className="text-3xl font-semibold text-gray-800 tracking-tight" style={{ fontFamily: 'var(--font-geist-sans), sans-serif' }}>
            {sectionTitle || "Loading Section..."}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 flex-1">
          {/* Left Column: Key Concepts */}
          <div className="col-span-1 bg-blue-50/50 p-6 rounded-xl border border-blue-100 h-fit">
            <h3 className="text-xl font-medium text-blue-800 mb-4 uppercase tracking-wider text-sm">Key Concepts</h3>
            <ul className="space-y-3">
              {concepts && concepts.length > 0 ? (
                concepts.map((concept, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-700">
                    <span className="text-blue-500 font-bold mt-0.5">•</span>
                    <span>{concept}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-400 italic">No key concepts listed.</li>
              )}
            </ul>
          </div>

          {/* Right Column: Dynamic Text (what is currently being taught) */}
          <div className="col-span-2 flex flex-col">
             <div className="flex-1">
               <p className="text-2xl leading-relaxed text-gray-800 font-medium">
                  {displayedText}
                  <span className="animate-pulse opacity-50 ml-1 inline-block w-1 h-6 bg-blue-500 align-middle"></span>
               </p>
             </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
