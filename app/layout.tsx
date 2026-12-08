import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title:'Guinness Digital & AI Academy', description:'Internal learning platform prototype for Guinness Nigeria' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
