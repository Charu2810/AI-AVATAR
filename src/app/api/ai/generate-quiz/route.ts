import { NextResponse } from "next/server";
import { generateQuiz } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { lessonContent } = body;

    if (!lessonContent) {
      return NextResponse.json({ error: "Missing lessonContent" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";
    if (isDemo) {
      return NextResponse.json({
        questions: [
          {
            question: "What is a neural network primarily inspired by?",
            type: "mcq",
            options: ["The human brain", "A computer processor", "A car engine", "A plant cell"],
            correctAnswer: "The human brain",
            explanation: "Neural networks are designed to mimic how neurons in the human brain interact.",
            difficulty: "easy",
            relatedSection: "Introduction"
          }
        ]
      });
    }

    const quiz = await generateQuiz(lessonContent);
    return NextResponse.json(quiz);
  } catch (error: any) {
    console.error("Error generating quiz:", error);
    return NextResponse.json({ error: error.message || "Failed to generate quiz" }, { status: 500 });
  }
}
