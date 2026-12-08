import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAcademySession } from '@/lib/permissions';

const input = z.object({ courseId: z.string().min(1) });
export async function POST(request: Request) {
  const session = await getAcademySession();
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  const parsed = input.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid course selection' }, { status: 400 });
  const course = await prisma.course.findFirst({ where: { id: parsed.data.courseId, status: 'PUBLISHED' } });
  if (!course) return NextResponse.json({ error: 'Course is not available for enrolment' }, { status: 404 });
  const enrollment = await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    update: {},
    create: { userId: session.user.id, courseId: course.id },
  });
  return NextResponse.json({ enrollment }, { status: 201 });
}
