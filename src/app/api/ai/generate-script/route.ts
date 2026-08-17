import { NextResponse } from "next/server";
import { generateTeachingScript } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { lessonStructure, sectionId } = body;

    if (!lessonStructure || !sectionId) {
      return NextResponse.json({ error: "Missing lessonStructure or sectionId" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";
    if (isDemo) {
      return NextResponse.json({
        segments: [
          { id: "seg-1", sectionId, text: "Hello everyone! Today we're going to dive into the fascinating world of neural networks.", purpose: "introduction", estimatedDurationSeconds: 10, keyConcepts: ["neural networks"] },
          { id: "seg-2", sectionId, text: "Think of them as the digital equivalent of a human brain, designed to recognize patterns and solve complex problems.", purpose: "explanation", estimatedDurationSeconds: 15, keyConcepts: ["brain", "patterns"] }
        ]
      });
    }

    const script = await generateTeachingScript(lessonStructure, sectionId);
    return NextResponse.json(script);
  } catch (error: any) {
    console.error("Error generating script:", error);
    return NextResponse.json({ error: error.message || "Failed to generate script" }, { status: 500 });
  }
}
