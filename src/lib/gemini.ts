import { GoogleGenAI, Type, Schema } from "@google/genai";

// Initialize the Google Gen AI SDK
// The SDK automatically picks up GEMINI_API_KEY from the environment if not explicitly passed,
// but we explicitly pass it for clarity based on the rules.
let aiInstance: GoogleGenAI | null = null;

export const getAi = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing from the environment. Gemini features will not work.");
    }
    aiInstance = new GoogleGenAI({ apiKey: apiKey || "MISSING_KEY" });
  }
  return aiInstance;
};


// Get the configured model or use a sensible default
export const getModel = () => {
  return process.env.GEMINI_MODEL || "gemini-3.5-flash";
};

// --- API Test Function ---
export async function testConnection() {
  if (!process.env.GEMINI_API_KEY) {
    return { configured: false, connected: false, message: "GEMINI_API_KEY is not configured" };
  }

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: getModel(),
      contents: "Explain artificial intelligence in one short sentence.",
    });
    
    if (response.text) {
       return {
         configured: true,
         connected: true,
         model: getModel(),
         message: "Gemini API connection successful",
         response: response.text
       };
    } else {
      return { configured: true, connected: false, message: "No response text from Gemini" };
    }
  } catch (error: any) {
    console.error("Gemini connection test failed:", error);
    return { configured: true, connected: false, message: "Gemini authentication or connection failed: " + error.message };
  }
}

// --- AI Teacher System Instruction ---
const teacherSystemInstruction = `
You are a knowledgeable, friendly, and expert AI Teacher. 
Follow these guidelines:
- Teach rather than just summarize.
- Explain concepts step-by-step.
- Start with fundamentals.
- Use simple language for beginners.
- Introduce technical terms gradually.
- Give examples.
- Use analogies when useful.
- Explain formulas if any.
- Connect concepts logically.
- Ask/answer conceptual questions.
- Provide short recaps.
- Avoid unnecessary repetition.
- Never invent facts presented as coming from the uploaded material.
`;

// --- Analysis & Content Generation Functions ---

export async function analyzeMaterial(content: string) {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      subject: { type: Type.STRING },
      difficulty: { type: Type.STRING, enum: ["beginner", "intermediate", "advanced"] },
      summary: { type: Type.STRING },
      learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
            definitions: { type: Type.ARRAY, items: { type: Type.STRING } },
            examples: { type: Type.ARRAY, items: { type: Type.STRING } },
            importantPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedMinutes: { type: Type.INTEGER }
          },
          required: ["id", "title", "concepts", "estimatedMinutes"]
        }
      },
      keyTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
      formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
      finalTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["title", "subject", "difficulty", "summary", "learningObjectives", "sections", "keyTerms"]
  };

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: `Analyze the following learning material and generate a comprehensive lesson plan.\n\nMaterial:\n${content}`,
    config: {
      systemInstruction: teacherSystemInstruction,
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateTeachingScript(lessonStructure: any, sectionId: string) {
  const section = lessonStructure.sections?.find((s: any) => s.id === sectionId);
  if (!section) throw new Error("Section not found");

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      segments: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            sectionId: { type: Type.STRING },
            text: { type: Type.STRING },
            purpose: { type: Type.STRING },
            estimatedDurationSeconds: { type: Type.INTEGER },
            keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["id", "sectionId", "text", "purpose", "estimatedDurationSeconds"]
        }
      }
    },
    required: ["segments"]
  };

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: `Write a natural, spoken teaching script for the following lesson section.
    The script must sound like spoken teaching (e.g., "Before we look at the equation, let's first understand...").
    Avoid robotic phrases. Break it down into logical spoken segments.
    
    Overall Lesson Topic: ${lessonStructure.title}
    Section Topic: ${section.title}
    Key Concepts: ${section.concepts?.join(", ")}
    Important Points: ${section.importantPoints?.join(", ")}
    `,
    config: {
      systemInstruction: teacherSystemInstruction,
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateWhiteboardPlan(scriptSegments: any[]) {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      scenes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            segmentId: { type: Type.STRING },
            durationSeconds: { type: Type.INTEGER },
            elements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["title", "heading", "text", "bullet", "definition", "arrow", "rectangle", "circle", "node", "flowchart", "equation", "highlight", "image", "step"] },
                  text: { type: Type.STRING },
                },
                required: ["type"]
              }
            }
          },
          required: ["id", "segmentId", "durationSeconds", "elements"]
        }
      }
    },
    required: ["scenes"]
  };

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: `Convert the following teaching script segments into a visual whiteboard plan.
    The whiteboard should complement the speech, NOT simply display the entire spoken script.
    Decide what should be visually displayed.
    
    Script Segments:
    ${JSON.stringify(scriptSegments, null, 2)}
    `,
    config: {
      systemInstruction: teacherSystemInstruction,
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function askTeacher(question: string, contextMaterial: string, history: any[] = []) {
  // Convert history format if needed (simplified for this example)
  const contents: any[] = [
    { role: "user", parts: [{ text: `Based ONLY on the following lesson material, answer the student's question.\n\nMaterial:\n${contextMaterial}` }] },
    { role: "model", parts: [{ text: "Understood. I will use the provided material to answer the student." }] }
  ];
  
  history.forEach(msg => {
    contents.push({
      role: msg.role === "student" ? "user" : "model",
      parts: [{ text: msg.text }]
    });
  });

  contents.push({ role: "user", parts: [{ text: question }] });

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: contents,
    config: {
      systemInstruction: teacherSystemInstruction,
    }
  });

  return response.text;
}

export async function generateQuiz(lessonContent: string) {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["mcq", "true/false", "short_answer"] },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
            relatedSection: { type: Type.STRING }
          },
          required: ["question", "type", "correctAnswer", "explanation", "difficulty"]
        }
      }
    },
    required: ["questions"]
  };

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: `Generate a short quiz (3-5 questions) based on the following material.\n\nMaterial:\n${lessonContent}`,
    config: {
      systemInstruction: teacherSystemInstruction,
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  return JSON.parse(response.text || "{}");
}
