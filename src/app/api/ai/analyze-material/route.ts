import { NextResponse } from "next/server";
import { analyzeMaterial } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { content } = body;

    if (!content) {
      return NextResponse.json({ error: "No content provided" }, { status: 400 });
    }

    const isDemo = process.env.DEMO_MODE === "true";
    if (isDemo) {
      return NextResponse.json({
        title: "Introduction to Neural Networks",
        subject: "Computer Science",
        difficulty: "beginner",
        summary: "A basic introduction to how neural networks function similarly to the human brain.",
        learningObjectives: ["Understand what a neural network is", "Learn the components of a perceptron"],
        sections: [
          { id: "s1", title: "Introduction", concepts: ["Neural Network", "AI"], estimatedMinutes: 2 },
          { id: "s2", title: "The Biological Inspiration", concepts: ["Neuron", "Brain"], estimatedMinutes: 2 },
          { id: "s3", title: "The Neuron (Perceptron)", concepts: ["Weights", "Bias", "Activation Function"], estimatedMinutes: 3 }
        ],
        keyTerms: ["Neuron", "Perceptron", "Weight", "Bias", "Activation Function"],
        formulas: ["y = activation(w * x + b)"],
        finalTakeaways: ["Neural networks are inspired by the brain.", "Neurons use weights, biases, and activation functions."]
      });
    }

    const plan = await analyzeMaterial(content);
    return NextResponse.json(plan);
  } catch (error: any) {
    console.error("Error analyzing material:", error);
    return NextResponse.json({ error: error.message || "Failed to analyze material" }, { status: 500 });
  }
}
