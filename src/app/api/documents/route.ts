import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { saveFile } from "@/lib/providers/storage";
import { readFile } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const { url, filePath } = await saveFile(file, "documents", file.name);

    let content = "";
    const ext = path.extname(file.name).toLowerCase();
    
    // Simple extraction for text files for now
    if (ext === ".txt" || ext === ".md" || ext === ".csv") {
      content = await readFile(filePath, "utf-8");
    } else {
      // For PDF/DOCX, in a real app, use pdf-parse or mammoth.
      // We will store it without content and rely on UI pasting for now if needed,
      // or mock it if DEMO_MODE.
      content = `[Extracted content from ${file.name}]`;
    }

    const document = await db.document.create({
      data: {
        fileName: file.name,
        fileType: file.type || "unknown",
        size: file.size,
        url,
        content,
        status: "ready"
      }
    });

    return NextResponse.json(document, { status: 201 });
  } catch (error: any) {
    console.error("Document upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const documents = await db.document.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(documents);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch documents" }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';  
