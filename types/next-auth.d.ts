import type { DefaultSession } from 'next-auth';
import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      department: string | null;
    } & NonNullable<DefaultSession['user']>;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    academyUserId?: string;
    academyRole?: string;
    academyName?: string;
    academyDepartment?: string | null;
  }
}
