import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { ServicioInformes } from './informes.service';
type Informe = Awaited<ReturnType<ServicioInformes['informe']>>;
const navy = rgb(0.06, 0.18, 0.34),
  blue = rgb(0.06, 0.35, 0.73),
  muted = rgb(0.29, 0.38, 0.49),
  pale = rgb(0.93, 0.96, 0.99),
  white = rgb(1, 1, 1);
export async function generarInformePdf(r: Informe) {
  const documento = await PDFDocument.create();
  documento.setTitle('EduScan · Informe de aprendizaje');
  const normal = await documento.embedFont(StandardFonts.Helvetica);
  const negrita = await documento.embedFont(StandardFonts.HelveticaBold);
  const caracteres = new Set(normal.getCharacterSet());
  let page = documento.addPage([595, 842]),
    y = 0;
  function texto(
    s: string,
    x: number,
    top: number,
    size = 11,
    strong = false,
    color = navy,
    width = 510,
  ) {
    const fuente = strong ? negrita : normal;
    let valor = Array.from(s)
      .map((c) => (caracteres.has(c.codePointAt(0)!) ? c : ' '))
      .join('');
    if (fuente.widthOfTextAtSize(valor, size) > width) {
      while (valor && fuente.widthOfTextAtSize(valor + '...', size) > width)
        valor = valor.slice(0, -1);
      valor += '...';
    }
    page.drawText(valor, { x, y: 842 - top, font: fuente, size, color });
  }
  function encabezado() {
    page.drawRectangle({ x: 0, y: 763, width: 595, height: 79, color: navy });
    texto('EduScan', 38, 48, 23, true, white);
    texto(
      r.student ? 'INFORME INDIVIDUAL' : 'INFORME GRUPAL',
      395,
      46,
      12,
      true,
      white,
    );
    texto(
      [r.institution, r.group, r.student].filter(Boolean).join('   /   '),
      38,
      108,
      14,
      true,
    );
    texto(
      r.from + '  al  ' + r.to + '    ·    Hora de Bolivia',
      38,
      129,
      11,
      false,
      muted,
    );
    texto('Uso privado   /   EduScan', 38, 815, 10, false, muted);
    texto('Página ' + documento.getPageCount(), 490, 815, 10, false, muted);
    y = 159;
  }
  function espacio(n: number) {
    if (y + n > 785) {
      page = documento.addPage([595, 842]);
      encabezado();
    }
  }
  encabezado();
  const t = r.totals;
  const stats = [
    ['Estudiantes', r.studentCount],
    ['Intentos', t.attempts],
    ['Aciertos', t.correct],
    ['Misiones', t.missions],
  ] as const;
  stats.forEach(([label, valor], i) => {
    const x = 38 + i * 132;
    page.drawRectangle({
      x,
      y: 842 - y - 66,
      width: 123,
      height: 66,
      color: pale,
    });
    texto(label, x + 11, y + 20, 10, false, muted);
    texto(String(valor), x + 11, y + 49, 21, true, blue);
  });
  y += 94;
  texto(
    'Diagnóstico ' +
      t.diagnostic +
      '    ·    Práctica ' +
      t.practice +
      '    ·    Verificación ' +
      t.verify +
      '    ·    Revisión ' +
      t.recheck,
    38,
    y,
    11,
    true,
  );
  y += 32;
  texto('Dificultades observadas en el diagnóstico', 38, y, 14, true);
  y += 21;
  texto(
    'Comprensión ' +
      t.comprehension +
      '   /   Operación ' +
      t.operation +
      '   /   Cálculo ' +
      t.calculation +
      '   /   Sin evidencia suficiente ' +
      t.insufficient,
    38,
    y,
    10,
    false,
    muted,
  );
  y += 32;
  texto('Siguiente paso', 38, y, 13, true, blue);
  y += 20;
  texto(r.recommendation, 38, y, 10);
  y += 34;
  function tabla(
    nombre: string,
    filas: {
      label: string;
      attempts: number;
      correct: number;
      verify: number;
    }[],
  ) {
    function cabecera() {
      texto(nombre, 38, y, 14, true);
      y += 25;
      ['Detalle', 'Intentos', 'Aciertos', 'Retos sin ayuda'].forEach((v, i) =>
        texto(v, [38, 290, 366, 455][i], y, 10, true, muted),
      );
      y += 10;
    }
    if (!filas.length) return;
    espacio(68);
    cabecera();
    filas.forEach((fila, i) => {
      if (y + 26 > 785) {
        espacio(27);
        cabecera();
      }
      if (i % 2 === 0)
        page.drawRectangle({
          x: 34,
          y: 842 - y - 25,
          width: 526,
          height: 25,
          color: pale,
        });
      texto(fila.label, 38, y + 17, 10, false, navy, 240);
      [fila.attempts, fila.correct, fila.verify].forEach((n, j) =>
        texto(String(n), [290, 366, 455][j], y + 17),
      );
      y += 26;
    });
    y += 30;
  }
  tabla(
    'Por competencia',
    r.topics.map((t) => ({ ...t, label: t.title })),
  );
  if (!r.student)
    tabla(
      'Por estudiante',
      r.students.map((s) => ({ ...s, label: s.name })),
    );
  espacio(35);
  texto(
    'Cada intento corresponde a un problema terminado. Las misiones se cuentan aparte.',
    38,
    y,
    10,
    false,
    muted,
  );
  return Buffer.from(await documento.save());
}
