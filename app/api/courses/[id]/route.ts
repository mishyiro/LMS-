import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

const updateInput = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'COMING_SOON', 'ARCHIVED']).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const parsed = updateInput.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update', details: parsed.error.flatten() }, { status: 400 });
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  const data = parsed.data;
  const course = await prisma.course.update({
    where: { id },
    data: { ...data, ...(data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED' ? { publishedAt: new Date() } : {}) },
  });
  return NextResponse.json({ course });
}
