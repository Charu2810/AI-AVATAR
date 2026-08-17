import { NextResponse } from "next/server";
import { saveFile } from "@/lib/providers/storage";
import { db } from "@/lib/db";
import { createPhotoAvatar } from "@/lib/providers/heygen";
import { analyzeMaterial, generateTeachingScript } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    // Avatar fields
    const avatarName = (formData.get("avatarName") as string) || "My Teacher Avatar";
    const image = formData.get("image") as File;
    
    // Lesson fields
    const lessonTitle = (formData.get("lessonTitle") as string) || "New Lesson";
    const lessonContent = formData.get("lessonContent") as string;
    // Optional PDF/File support for later
    const lessonFile = formData.get("lessonFile") as File;

    if (!image) {
      return NextResponse.json({ error: "Avatar image is required" }, { status: 400 });
    }

    if (!lessonContent && !lessonFile) {
      return NextResponse.json({ error: "Lesson content is required" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";

    // --- 1. Process Avatar ---
    const { url: imageUrl } = await saveFile(image, "avatars", image.name || "upload.jpg");
    
    let heygenAvatarId = null;
    let avatarStatus = "ready";
    let provider = "mock";
    let heygenError = null;

    if (!isDemo) {
      try {
        heygenAvatarId = await createPhotoAvatar(imageUrl, avatarName);
        provider = "heygen";
      } catch (e: any) {
        console.error("HeyGen creation failed/not supported:", e.message);
        heygenError = e.message;
        provider = "local_only"; 
      }
    }

    const avatar = await db.avatar.create({
      data: {
        name: avatarName,
        imageUrl,
        heygenAvatarId,
        status: avatarStatus,
        provider,
      }
    });

    // --- 2. Process Lesson ---
    let textContent = lessonContent;
    let documentId = null;

    if (lessonFile) {
        // Save document and extract text (assuming basic implementation here, normally requires a parser)
        const { url: docUrl } = await saveFile(lessonFile, "documents", lessonFile.name);
        const doc = await db.document.create({
            data: {
                fileName: lessonFile.name,
                fileType: lessonFile.type,
                size: lessonFile.size,
                url: docUrl,
                content: lessonContent || "Extracted content placeholder",
                status: "ready"
            }
        });
        documentId = doc.id;
        textContent = lessonContent || doc.content || "";
    }

    const lesson = await db.lesson.create({
      data: {
        title: lessonTitle,
        documentId: documentId,
        avatarId: avatar.id,
        difficulty: "intermediate",
        style: "detailed",
        language: "English",
        status: "generating"
      }
    });

    // --- 3. Generate Lesson Script using Gemini ---
    try {
        const analysis = await analyzeMaterial(textContent);
        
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
        await db.lesson.update({
            where: { id: lesson.id },
            data: { status: "ready" }
        });

    } catch (e) {
        console.error("Lesson generation failed", e);
        await db.lesson.update({
            where: { id: lesson.id },
            data: { status: "draft" }
        });
        // Still return the lesson so the user can see it failed or retry
    }

    return NextResponse.json({ 
      success: true,
      lessonId: lesson.id,
      avatarId: avatar.id,
      warning: heygenError ? `Avatar saved locally (HeyGen failed: ${heygenError})` : null
    }, { status: 201 });

  } catch (error: any) {
    console.error("Quick Start API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to process request" }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
