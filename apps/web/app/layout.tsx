import '@fontsource-variable/dm-sans';
import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'EduScan · Matemática' };
export default function Diseno({ children }: { children: ReactNode }) {
  return (
    <html lang="es-BO">
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
