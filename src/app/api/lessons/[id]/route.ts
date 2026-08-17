import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const lessonId = (await params).id;
    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: {
        document: true,
        avatar: true,
        voice: true,
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            segments: {
              orderBy: { orderIndex: 'asc' },
              include: {
                scenes: true
              }
            }
          }
        },
        videos: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    return NextResponse.json(lesson);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const lessonId = (await params).id;
    await db.lesson.delete({
      where: { id: lessonId }
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
