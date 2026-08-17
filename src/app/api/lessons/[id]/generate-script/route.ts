import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateTeachingScript } from "@/lib/gemini";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const lessonId = (await params).id;
    const body = await request.json();
    const { sectionId } = body;

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: { sections: true }
    });

    if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

    const section = lesson.sections.find(s => s.id === sectionId);
    if (!section) return NextResponse.json({ error: "Section not found" }, { status: 404 });

    // Call Gemini
    // For generateTeachingScript we pass the full lesson as structure
    const lessonStructure = {
      title: lesson.title,
      sections: lesson.sections.map(s => ({
        id: s.id,
        title: s.title,
        concepts: JSON.parse(s.concepts || "[]")
      }))
    };

    const scriptData = await generateTeachingScript(lessonStructure, sectionId);

    // Save segments
    if (scriptData.segments && Array.isArray(scriptData.segments)) {
      // First clear existing segments for this section
      await db.scriptSegment.deleteMany({ where: { sectionId } });

      for (let i = 0; i < scriptData.segments.length; i++) {
        const seg = scriptData.segments[i];
        await db.scriptSegment.create({
          data: {
            sectionId,
            orderIndex: i,
            text: seg.text,
            purpose: seg.purpose || "",
            estimatedDurationSeconds: seg.estimatedDurationSeconds || 10
          }
        });
      }
    }

    const segments = await db.scriptSegment.findMany({ where: { sectionId }, orderBy: { orderIndex: 'asc' } });
    return NextResponse.json(segments);
  } catch (error: any) {
    console.error("Script generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
