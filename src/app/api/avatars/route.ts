import { NextResponse } from "next/server";
import { saveFile } from "@/lib/providers/storage";
import { db } from "@/lib/db";
import { createPhotoAvatar } from "@/lib/providers/heygen";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = formData.get("name") as string;
    const voice = formData.get("voice") as string;
    const image = formData.get("image") as File;

    if (!name || !image) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";

    // 1. Save file locally
    const { url: imageUrl } = await saveFile(image, "avatars", image.name || "upload.jpg");

    // 2. Attempt HeyGen integration if not demo
    let heygenAvatarId = null;
    let status = "ready";
    let provider = "mock";
    let heygenError = null;

    if (!isDemo) {
      try {
        heygenAvatarId = await createPhotoAvatar(imageUrl, name);
        provider = "heygen";
      } catch (e: any) {
        console.error("HeyGen creation failed/not supported:", e.message);
        heygenError = e.message;
        provider = "local_only"; 
        // We still save the avatar to our DB so the user can see it,
        // but note the limitation.
      }
    }

    // 3. Save to database
    const avatar = await db.avatar.create({
      data: {
        name,
        imageUrl,
        heygenAvatarId,
        status,
        provider,
      }
    });

    return NextResponse.json({ 
      avatar,
      warning: heygenError ? `Saved locally, but HeyGen API failed: ${heygenError}` : null
    }, { status: 201 });

  } catch (error: any) {
    console.error("Avatar API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to process avatar" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const avatars = await db.avatar.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(avatars);
  } catch (error: any) {
    console.error("Avatar fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch avatars" }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';  
