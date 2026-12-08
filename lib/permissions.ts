import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function getAcademySession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session;
}

export async function requireAdmin() {
  const session = await getAcademySession();
  if (!session || !['COURSE_ADMIN', 'PLATFORM_ADMIN'].includes(session.user.role)) return null;
  return session;
}
