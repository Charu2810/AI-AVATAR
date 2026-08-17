import { NextResponse } from "next/server";
import { testHeygenConnection } from "@/lib/providers/heygen";

export async function GET() {
  const status = await testHeygenConnection();
  return NextResponse.json(status);
}
