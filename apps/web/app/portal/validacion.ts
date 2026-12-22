export type Errores = Partial<Record<string, string>>;

export function validarCampo(campo: string, valor: string): string | undefined {
  if (campo === 'name') {
    const nombre = valor.normalize('NFC').replace(/ +/g, ' ').trim();
    if (!nombre) return 'Escribe un nombre.';
    if ([...nombre].length < 2 || [...nombre].length > 80)
      return 'Usa entre 2 y 80 caracteres.';
    if (!/^[^\p{C}\p{Zl}\p{Zp}<>]+$/u.test(nombre))
      return 'Escribe una sola línea sin caracteres de control ni < o >.';
    if (!/[\p{L}\p{N}]/u.test(nombre))
      return 'Incluye al menos una letra o un número.';
  } else if (campo === 'username') {
    if (!valor) return 'Escribe un usuario.';
    if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(valor))
      return 'Usa de 3 a 40 caracteres. Empieza con una minúscula sin tilde o un número. También puedes usar punto, guion y guion bajo.';
  } else if (campo === 'password') {
    if (!valor) return 'Escribe una contraseña.';
    if (!/\S/.test(valor))
      return 'La contraseña no puede contener solo espacios.';
    if ([...valor].length < 12 || [...valor].length > 128)
      return 'Usa entre 12 y 128 caracteres.';
  } else if (!valor) return 'Selecciona una opción.';
}
