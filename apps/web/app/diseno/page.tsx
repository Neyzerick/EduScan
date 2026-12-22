import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpen } from 'lucide-react';
import { Killa } from '../estudiante/visual/killa';
import { Paisaje } from '../estudiante/paisaje';
import { Taller } from './taller';
import tokens from '../estudiante/visual/sistema.module.css';
import s from './diseno.module.css';

export const metadata: Metadata = {
  title: 'EduScan · Taller de Killa',
  robots: { index: false, follow: false },
};
export default function Diseno() {
  return (
    <main className={tokens.sistema + ' ' + s.pagina}>
      <header>
        <Link href="/">
          <BookOpen aria-hidden />
          Edu<span>Scan</span>
        </Link>
        <small>Vista de práctica</small>
      </header>
      <section className={s.hero}>
        <Paisaje />
        <div className={s.mascota}>
          <Killa />
        </div>
        <div className={s.titulo}>
          <h1>¡Hola, soy Killa!</h1>
          <p>
            Vamos a crear tejidos de colores mientras exploramos las fracciones.
          </p>
        </div>
      </section>
      <Taller />
      <footer>Práctica de ejemplo · Tus respuestas no se guardan.</footer>
    </main>
  );
}
