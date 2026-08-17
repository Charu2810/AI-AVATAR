import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getVideoStatus } from "@/lib/providers/heygen";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get("videoId");

    if (!videoId) {
      return NextResponse.json({ error: "videoId is required" }, { status: 400 });
    }

    const videoRecord = await db.generatedVideo.findUnique({
      where: { id: videoId }
    });

    if (!videoRecord) {
      return NextResponse.json({ error: "Video record not found" }, { status: 404 });
    }

    if (!videoRecord.heygenJobId) {
      return NextResponse.json(videoRecord);
    }

    // If it's already completed or failed, just return it
    if (videoRecord.status === "completed" || videoRecord.status === "failed") {
      return NextResponse.json(videoRecord);
    }

    let statusData: any = {};
    if (process.env.DEMO_MODE === "true" && videoRecord.heygenJobId === "demo_job_12345") {
       // Mock complete after some time if in demo mode
       statusData = { status: "completed", video_url: "https://www.w3schools.com/html/mov_bbb.mp4" };
    } else {
       statusData = await getVideoStatus(videoRecord.heygenJobId);
    }

    // statusData.status from HeyGen can be 'pending', 'processing', 'completed', 'failed'
    // Update DB if status changed
    let mappedStatus = videoRecord.status;
    let videoUrl = videoRecord.videoUrl;

    if (statusData.status === "completed" || statusData.status === "success") {
      mappedStatus = "completed";
      videoUrl = statusData.video_url || statusData.url;
    } else if (statusData.status === "failed") {
      mappedStatus = "failed";
    }

    if (mappedStatus !== videoRecord.status || videoUrl !== videoRecord.videoUrl) {
      const updatedVideo = await db.generatedVideo.update({
        where: { id: videoId },
        data: {
          status: mappedStatus,
          videoUrl: videoUrl,
        }
      });
      
      // If completed, update lesson status too
      if (mappedStatus === "completed") {
         await db.lesson.update({
           where: { id: videoRecord.lessonId },
           data: { status: "ready" }
         });
      }
      return NextResponse.json(updatedVideo);
    }

    return NextResponse.json(videoRecord);
  } catch (error: any) {
    console.error("Video status check error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
