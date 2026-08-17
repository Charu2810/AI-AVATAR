import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getVideoStatus } from "@/lib/providers/heygen";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const job = await db.job.findUnique({
      where: { id: (await params).id }
    });

    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

    // If job is already completed or failed, just return it
    if (job.status === "completed" || job.status === "failed") {
      return NextResponse.json(job);
    }

    const isDemo = process.env.DEMO_MODE === "true";

    if (!isDemo && job.type === "heygen_video" && job.providerJobId) {
      try {
        const heygenStatus = await getVideoStatus(job.providerJobId);
        
        let newStatus = job.status;
        let result = job.result;
        let error = job.error;

        if (heygenStatus.status === "completed") {
          newStatus = "completed";
          result = JSON.stringify({ videoUrl: heygenStatus.video_url });

          // Also update the generated video record
          await db.generatedVideo.updateMany({
            where: { heygenJobId: job.providerJobId },
            data: { status: "completed", videoUrl: heygenStatus.video_url }
          });

        } else if (heygenStatus.status === "failed") {
          newStatus = "failed";
          error = heygenStatus.error?.message || "Unknown error";
          
          await db.generatedVideo.updateMany({
            where: { heygenJobId: job.providerJobId },
            data: { status: "failed", error }
          });
        }

        if (newStatus !== job.status) {
          const updatedJob = await db.job.update({
            where: { id: job.id },
            data: { status: newStatus, result, error }
          });
          return NextResponse.json(updatedJob);
        }

      } catch (e: any) {
        console.error("Failed to poll HeyGen:", e);
      }
    } else if (isDemo) {
      // Mock progress
      const updatedJob = await db.job.update({
        where: { id: job.id },
        data: { status: "completed", result: JSON.stringify({ videoUrl: "/mock-video.mp4" }) }
      });
      return NextResponse.json(updatedJob);
    }

    return NextResponse.json(job);
  } catch (error: any) {
    console.error("Job status error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
