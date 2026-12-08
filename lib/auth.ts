import type { NextAuthOptions } from 'next-auth';
import AzureADProvider from 'next-auth/providers/azure-ad';
import { prisma } from '@/lib/prisma';

const tenantId = process.env.AZURE_AD_TENANT_ID;
const clientId = process.env.AZURE_AD_CLIENT_ID;
const clientSecret = process.env.AZURE_AD_CLIENT_SECRET;

export const authConfigured = Boolean(tenantId && clientId && clientSecret && process.env.NEXTAUTH_SECRET);

export const authOptions: NextAuthOptions = {
  providers: authConfigured ? [AzureADProvider({
    clientId: clientId!,
    clientSecret: clientSecret!,
    tenantId: tenantId!,
    authorization: { params: { scope: 'openid profile email User.Read' } },
  })] : [],
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/signin' },
  callbacks: {
    async signIn({ account, profile }) {
      if (!authConfigured || account?.provider !== 'azure-ad' || !profile) return false;
      const p = profile as typeof profile & { oid?: string; tid?: string; preferred_username?: string; email?: string; name?: string };
      // Restrict sign-in to the configured Guinness Microsoft tenant.
      if (!p.oid || p.tid !== tenantId) return false;
      const email = p.email ?? p.preferred_username;
      if (!email) return false;
      const existing = await prisma.user.findUnique({ where: { entraObjectId: p.oid } });
      if (existing && !existing.active) return false; // Respect employee offboarding / access suspension.
      if (existing) {
        await prisma.user.update({ where: { id: existing.id }, data: { email, displayName: p.name ?? email } });
      } else {
        await prisma.user.create({ data: { entraObjectId: p.oid, email, displayName: p.name ?? email, role: 'LEARNER' } });
      }
      return true;
    },
    async jwt({ token, account, profile }) {
      if (account && profile) {
        const p = profile as typeof profile & { oid?: string };
        if (p.oid) {
          const user = await prisma.user.findUnique({ where: { entraObjectId: p.oid } });
          if (user) {
            token.academyUserId = user.id;
            token.academyRole = user.role;
            token.academyName = user.displayName;
            token.academyDepartment = user.department;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.academyUserId ?? '');
        session.user.role = String(token.academyRole ?? 'LEARNER');
        session.user.department = token.academyDepartment ? String(token.academyDepartment) : null;
      }
      return session;
    },
  },
};
