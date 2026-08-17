import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateVideo } from "@/lib/providers/heygen";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const lessonId = (await params).id;
    const body = await request.json();
    const { sectionId } = body;

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: { avatar: true, voice: true }
    });

    if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

    const segments = await db.scriptSegment.findMany({
      where: { sectionId },
      orderBy: { orderIndex: 'asc' }
    });

    if (segments.length === 0) {
      return NextResponse.json({ error: "No script segments to generate video for" }, { status: 400 });
    }

    const fullScript = segments.map(s => s.text).join(" ");

    const isDemo = process.env.DEMO_MODE === "true";
    let providerJobId = "mock-job-id";

    if (!isDemo) {
      if (!lesson.avatar?.heygenAvatarId) {
        return NextResponse.json({ error: "Avatar does not have a valid HeyGen ID" }, { status: 400 });
      }
      if (!lesson.voice?.heygenVoiceId) {
        return NextResponse.json({ error: "Voice does not have a valid HeyGen ID" }, { status: 400 });
      }

      try {
        providerJobId = await generateVideo(lesson.avatar.heygenAvatarId, lesson.voice.heygenVoiceId, fullScript);
      } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
      }
    }

    const job = await db.job.create({
      data: {
        type: "heygen_video",
        status: "processing",
        providerJobId,
        lessonId
      }
    });

    const video = await db.generatedVideo.create({
      data: {
        lessonId,
        heygenJobId: providerJobId,
        status: "processing",
      }
    });

    return NextResponse.json({ job, video }, { status: 201 });
  } catch (error: any) {
    console.error("Video generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
