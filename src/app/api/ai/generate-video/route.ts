import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateVideo } from "@/lib/providers/heygen";

export async function POST(request: Request) {
  try {
    const { lessonId } = await request.json();

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: {
        sections: {
          include: {
            segments: true,
          },
          orderBy: { orderIndex: 'asc' }
        },
      }
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    // Compile script
    let fullScript = "";
    for (const section of lesson.sections) {
      // sort segments by orderIndex
      const sortedSegments = section.segments.sort((a, b) => a.orderIndex - b.orderIndex);
      for (const segment of sortedSegments) {
        fullScript += segment.text + " ";
      }
    }

    if (!fullScript.trim()) {
      return NextResponse.json({ error: "Lesson has no script content to generate video" }, { status: 400 });
    }

    // Default HeyGen identifiers if none provided in DB
    const avatarId = lesson.avatarId || "josh_lite3_20230714";
    const voiceId = lesson.voiceId || "1bd001e7e50f421d891986aad5158bc8";

    // Call HeyGen
    let heygenJobId = "";
    try {
       heygenJobId = await generateVideo(avatarId, voiceId, fullScript.trim());
    } catch (e: any) {
       console.error("HeyGen video generation failed:", e);
       // We can mock it if DEMO_MODE or just fail
       if (process.env.DEMO_MODE === "true") {
           heygenJobId = "demo_job_12345";
       } else {
           throw e;
       }
    }

    // Create GeneratedVideo record
    const video = await db.generatedVideo.create({
      data: {
        lessonId: lesson.id,
        heygenJobId,
        status: "processing",
      }
    });

    // Update Lesson status
    await db.lesson.update({
      where: { id: lesson.id },
      data: { status: "generating" }
    });

    return NextResponse.json(video);
  } catch (error: any) {
    console.error("Generate video API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
