import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions, authConfigured } from '@/lib/auth';

export default async function SignInPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/');
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f7f2', padding: 24 }}>
    <section style={{ width: '100%', maxWidth: 440, background: '#fff', border: '1px solid #e7e4da', borderRadius: 14, padding: 36, textAlign: 'center' }}>
      <div style={{ width: 48, height: 48, margin: '0 auto 18px', display: 'grid', placeItems: 'center', background: '#d9b44f', borderRadius: 10, fontFamily: 'Georgia', fontWeight: 700, fontSize: 30 }}>G</div>
      <p style={{ color: '#a17b27', letterSpacing: 2, fontSize: 10, fontWeight: 700 }}>GUINNESS DIGITAL & AI ACADEMY</p>
      <h1 style={{ fontSize: 26, margin: '12px 0' }}>Sign in to your academy</h1>
      <p style={{ color: '#777', fontSize: 13, lineHeight: 1.6 }}>Use your Guinness Nigeria Microsoft work account to access learning.</p>
      {!authConfigured ? <div style={{ marginTop: 24, padding: 14, background: '#f7f2e5', borderRadius: 8, color: '#765d24', fontSize: 12, lineHeight: 1.6 }}>Microsoft sign-in is not configured yet. Ask Guinness IT for the Entra application registration details, then add them to the approved environment.</div> : <a href="/api/auth/signin/azure-ad" style={{ display: 'block', marginTop: 24, padding: 13, background: '#292b25', color: '#fff', borderRadius: 7, textDecoration: 'none', fontSize: 13, fontWeight: 700 }}>Continue with Microsoft</a>}
      <p style={{ marginTop: 25, color: '#999', fontSize: 10 }}>Internal learning platform · Guinness Nigeria</p>
    </section>
  </main>;
}
