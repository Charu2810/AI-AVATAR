import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateWhiteboardPlan } from "@/lib/gemini";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const lessonId = (await params).id;
    const body = await request.json();
    const { sectionId } = body;

    const segments = await db.scriptSegment.findMany({
      where: { sectionId },
      orderBy: { orderIndex: 'asc' }
    });

    if (segments.length === 0) {
      return NextResponse.json({ error: "No script segments found for this section" }, { status: 400 });
    }

    const segmentsData = segments.map(s => ({
      id: s.id,
      text: s.text,
      estimatedDurationSeconds: s.estimatedDurationSeconds
    }));

    const whiteboardData = await generateWhiteboardPlan(segmentsData);

    if (whiteboardData.scenes && Array.isArray(whiteboardData.scenes)) {
      // Clear old scenes for this section
      const segmentIds = segments.map(s => s.id);
      await db.whiteboardScene.deleteMany({ where: { segmentId: { in: segmentIds } } });

      for (const scene of whiteboardData.scenes) {
        // Find matching segment ID
        const matchedSegment = segments.find(s => s.id === scene.segmentId);
        if (matchedSegment) {
          await db.whiteboardScene.create({
            data: {
              segmentId: matchedSegment.id,
              startTime: 0, // Should be calculated or returned by Gemini
              endTime: scene.durationSeconds || matchedSegment.estimatedDurationSeconds,
              elements: JSON.stringify(scene.elements || [])
            }
          });
        }
      }
    }

    const scenes = await db.whiteboardScene.findMany({
      where: { segment: { sectionId } },
      include: { segment: true }
    });

    return NextResponse.json(scenes);
  } catch (error: any) {
    console.error("Whiteboard generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
