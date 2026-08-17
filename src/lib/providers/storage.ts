import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export async function initStorage() {
  const dirs = ["avatars", "voices", "documents", "videos"];
  for (const dir of dirs) {
    try {
      await mkdir(path.join(UPLOADS_DIR, dir), { recursive: true });
    } catch (e) {
      // Ignore if exists
    }
  }
}

export async function saveFile(
  file: File | Blob, 
  directory: "avatars" | "voices" | "documents" | "videos", 
  originalName: string
): Promise<{ url: string; filePath: string }> {
  await initStorage();
  
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(originalName) || "";
  const uniqueName = `${crypto.randomBytes(16).toString("hex")}${ext}`;
  
  const relativePath = path.join(directory, uniqueName);
  const absolutePath = path.join(UPLOADS_DIR, relativePath);
  
  await writeFile(absolutePath, buffer);
  
  return {
    url: `/uploads/${relativePath.replace(/\\/g, '/')}`,
    filePath: absolutePath
  };
}
