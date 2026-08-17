import { NextResponse } from "next/server";
import { askTeacher } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { question, contextMaterial, history } = body;

    if (!question || !contextMaterial) {
      return NextResponse.json({ error: "Missing question or contextMaterial" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";
    if (isDemo) {
      return NextResponse.json({
        answer: "This is a demo response. In a real environment, I would explain that a neural network is a machine learning model inspired by the brain."
      });
    }

    const answer = await askTeacher(question, contextMaterial, history || []);
    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error("Error in teacher chat:", error);
    return NextResponse.json({ error: error.message || "Failed to answer question" }, { status: 500 });
  }
}
