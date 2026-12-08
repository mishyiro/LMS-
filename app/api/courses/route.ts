import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAcademySession, requireAdmin } from '@/lib/permissions';

const courseInput = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(100),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Beginner'),
  durationMins: z.number().int().positive().max(10000).optional(),
  status: z.enum(['DRAFT', 'COMING_SOON']).default('DRAFT'),
});

export async function GET() {
  const session = await getAcademySession();
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  const isAdmin = ['COURSE_ADMIN', 'PLATFORM_ADMIN'].includes(session.user.role);
  const courses = await prisma.course.findMany({
    where: isAdmin ? {} : { status: { in: ['PUBLISHED', 'COMING_SOON'] } },
    include: { category: true, modules: { orderBy: { position: 'asc' }, include: { lessons: { orderBy: { position: 'asc' } } } } },
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json({ courses });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const parsed = courseInput.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid course details', details: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;
  const category = await prisma.category.upsert({ where: { name: data.category }, update: {}, create: { name: data.category } });
  const course = await prisma.course.create({
    data: { title: data.title, slug: data.slug, description: data.description, level: data.level, durationMins: data.durationMins, status: data.status, categoryId: category.id, createdById: session.user.id },
    include: { category: true },
  });
  return NextResponse.json({ course }, { status: 201 });
}
