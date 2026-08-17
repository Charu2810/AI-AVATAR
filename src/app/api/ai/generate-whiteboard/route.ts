import { NextResponse } from "next/server";
import { generateWhiteboardPlan } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { scriptSegments } = body;

    if (!scriptSegments || !Array.isArray(scriptSegments)) {
      return NextResponse.json({ error: "Missing or invalid scriptSegments" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";
    if (isDemo) {
      return NextResponse.json({
        scenes: scriptSegments.map((seg: any) => ({
          id: `scene-${seg.id}`,
          segmentId: seg.id,
          durationSeconds: seg.estimatedDurationSeconds || 15,
          elements: [
             { type: "title", text: "Neural Networks" },
             { type: "text", text: "The digital brain." }
          ]
        }))
      });
    }

    const plan = await generateWhiteboardPlan(scriptSegments);
    return NextResponse.json(plan);
  } catch (error: any) {
    console.error("Error generating whiteboard:", error);
    return NextResponse.json({ error: error.message || "Failed to generate whiteboard" }, { status: 500 });
  }
}
