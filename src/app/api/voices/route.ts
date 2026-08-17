import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getVoices } from "@/lib/providers/heygen";

export async function GET() {
  try {
    const isDemo = process.env.DEMO_MODE === "true";
    let providerVoices = [];

    if (!isDemo) {
      try {
        providerVoices = await getVoices();
      } catch (e: any) {
        console.error("Failed to fetch HeyGen voices:", e.message);
        // Fallback to local
      }
    }

    const localVoices = await db.voiceProfile.findMany({
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({
      local: localVoices,
      provider: providerVoices
    });
  } catch (error: any) {
    console.error("Voice fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch voices" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  // Mock endpoint for uploading a custom voice
  try {
    const formData = await request.formData();
    const name = formData.get("name") as string;

    if (!name) {
      return NextResponse.json({ error: "Missing name" }, { status: 400 });
    }

    const voice = await db.voiceProfile.create({
      data: {
        name,
        provider: "local_mock",
        status: "ready"
      }
    });

    return NextResponse.json(voice, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';  
