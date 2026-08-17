import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyzeMaterial, generateTeachingScript } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, documentId, content, avatarId, voiceId, difficulty, style, language } = body;

    let textContent = content;

    // 1. Fetch document content if documentId is provided
    if (documentId) {
      const document = await db.document.findUnique({ where: { id: documentId } });
      if (!document) {
        return NextResponse.json({ error: "Document not found" }, { status: 404 });
      }
      textContent = document.content || `Title: ${document.fileName}`;
    }

    if (!textContent) {
      return NextResponse.json({ error: "Either documentId or content must be provided" }, { status: 400 });
    }

    // 2. Create the lesson in draft state
    const lesson = await db.lesson.create({
      data: {
        title: title || "New Lesson",
        documentId,
        avatarId,
        voiceId,
        difficulty: difficulty || "intermediate",
        style: style || "detailed",
        language: language || "English",
        status: "generating"
      }
    });

    // 3. Analyze material via Gemini if not provided
    let analysis = body.lessonStructure;
    if (!analysis) {
       analysis = await analyzeMaterial(textContent);
    }

    // Update document topics
    if (analysis.subject && documentId) {
      await db.document.update({
        where: { id: documentId },
        data: { topics: JSON.stringify([analysis.subject]) }
      });
    }

    // Create sections based on analysis and generate scripts
    if (analysis.sections && Array.isArray(analysis.sections)) {
      for (let i = 0; i < analysis.sections.length; i++) {
        const sec = analysis.sections[i];
        const section = await db.lessonSection.create({
          data: {
            lessonId: lesson.id,
            title: sec.title || `Section ${i + 1}`,
            orderIndex: i,
            concepts: JSON.stringify(sec.concepts || []),
            estimatedMinutes: sec.estimatedMinutes || 5
          }
        });

        // Generate script for this section
        try {
           const script = await generateTeachingScript(analysis, sec.id);
           if (script && script.segments) {
              for (let j = 0; j < script.segments.length; j++) {
                 const seg = script.segments[j];
                 await db.scriptSegment.create({
                    data: {
                       sectionId: section.id,
                       orderIndex: j,
                       text: seg.text || "",
                       purpose: seg.purpose || "",
                       estimatedDurationSeconds: seg.estimatedDurationSeconds || 10
                    }
                 });
              }
           }
        } catch (e) {
           console.error("Failed to generate script for section", section.id, e);
        }
      }
    }

    // Update lesson status
    const updatedLesson = await db.lesson.update({
      where: { id: lesson.id },
      data: { status: "ready" },
      include: { sections: true }
    });

    return NextResponse.json(updatedLesson, { status: 201 });
  } catch (error: any) {
    console.error("Lesson creation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const lessons = await db.lesson.findMany({
      include: { avatar: true, document: true },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(lessons);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch lessons" }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';  
