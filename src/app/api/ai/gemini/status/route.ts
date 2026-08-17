import { NextResponse } from "next/server";
import { testConnection } from "@/lib/gemini";

export async function GET() {
  const status = await testConnection();
  return NextResponse.json(status);
}
