import type { ConNombre, Miembro, EnviarFormulario } from './tipos';
import { Formulario } from './formulario';

export function Gestion({
  global: general,
  schools: colegios,
  id,
  members: miembros,
  groups: grupos,
  submit: enviar,
}: {
  global: boolean;
  schools: ConNombre[];
  id?: string;
  members: Miembro[];
  groups: ConNombre[];
  submit: EnviarFormulario;
}) {
  const personas = (...roles: string[]) =>
    miembros
      .filter((m) => roles.includes(m.role))
      .map((m) => ({ id: m.userId, name: m.user.username }));
  const centro = { institutionId: id ?? '' };
  return (
    <div className="pair" id="gestion">
      <Formulario
        enviar={enviar}
        accion={general ? 'institution' : 'group'}
        titulo={general ? 'Nueva institución' : 'Nuevo grupo'}
        boton={general ? 'Crear institución' : 'Crear grupo'}
        ocultos={general ? {} : centro}
        campos={[
          {
            nombre: 'name',
            etiqueta: 'Nombre',
            ayuda: general ? 'Ejemplo: Colegio San José' : 'Ejemplo: 6.º A',
          },
        ]}
      />
      {colegios.length > 0 && (
        <Formulario
          enviar={enviar}
          accion="member"
          titulo={general ? 'Alta de administrador' : 'Nuevo miembro'}
          boton="Crear cuenta"
          ocultos={general ? { role: 'ADMIN' } : centro}
          campos={[
            general
              ? {
                  nombre: 'institutionId',
                  etiqueta: 'Institución',
                  opciones: colegios,
                  inicial: id,
                }
              : {
                  nombre: 'role',
                  etiqueta: 'Rol',
                  opciones: [
                    { id: 'STUDENT', name: 'Estudiante' },
                    { id: 'TEACHER', name: 'Docente' },
                    { id: 'FAMILY', name: 'Familiar' },
                  ],
                },
            {
              nombre: 'username',
              etiqueta: 'Usuario',
              ayuda: 'De 3 a 40 caracteres. Ejemplo: estudiante_01',
            },
            {
              nombre: 'password',
              etiqueta: 'Contraseña',
              ayuda: 'De 12 a 128 caracteres.',
            },
          ]}
        />
      )}
      {!general && (
        <>
          <Formulario
            enviar={enviar}
            accion="join"
            titulo="Integrantes del grupo"
            boton="Añadir al grupo"
            ocultos={centro}
            campos={[
              { nombre: 'groupId', etiqueta: 'Grupo', opciones: grupos },
              {
                nombre: 'userId',
                etiqueta: 'Estudiante o docente',
                opciones: personas('TEACHER', 'STUDENT'),
              },
            ]}
          />
          <Formulario
            enviar={enviar}
            accion="family"
            titulo="Vínculo familiar"
            boton="Vincular"
            ocultos={centro}
            campos={[
              {
                nombre: 'familyId',
                etiqueta: 'Familiar',
                opciones: personas('FAMILY'),
              },
              {
                nombre: 'studentId',
                etiqueta: 'Estudiante',
                opciones: personas('STUDENT'),
              },
            ]}
          />
        </>
      )}
    </div>
  );
}
