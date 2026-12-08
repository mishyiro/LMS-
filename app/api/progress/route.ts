import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAcademySession } from '@/lib/permissions';

const input = z.object({ lessonId: z.string().min(1), completed: z.boolean() });

export async function PATCH(request: Request) {
  const session = await getAcademySession();
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  const parsed = input.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid progress update' }, { status: 400 });
  const lesson = await prisma.lesson.findUnique({ where: { id: parsed.data.lessonId }, include: { module: true } });
  if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.user.id, courseId: lesson.module.courseId } } });
  if (!enrollment) return NextResponse.json({ error: 'Enrolment required' }, { status: 403 });
  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
    update: { completed: parsed.data.completed, completedAt: parsed.data.completed ? new Date() : null },
    create: { userId: session.user.id, lessonId: lesson.id, completed: parsed.data.completed, completedAt: parsed.data.completed ? new Date() : null },
  });
  const lessons = await prisma.lesson.count({ where: { module: { courseId: lesson.module.courseId } } });
  const completedLessons = await prisma.lessonProgress.count({ where: { userId: session.user.id, completed: true, lesson: { module: { courseId: lesson.module.courseId } } } });
  const progressPct = lessons ? Math.round((completedLessons / lessons) * 100) : 0;
  await prisma.enrollment.update({ where: { id: enrollment.id }, data: { progressPct, status: progressPct === 100 ? 'COMPLETED' : progressPct > 0 ? 'IN_PROGRESS' : 'ENROLLED', completedAt: progressPct === 100 ? new Date() : null } });
  return NextResponse.json({ progress, progressPct });
}
