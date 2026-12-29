import { useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, Pencil, Sparkles } from 'lucide-react';
import { CONTRASENA_MINIMA, generarContrasena } from '../data/perfilData';
import { Campo, describe, EncabezadoModal, ModalBase } from './modalShared';
import { FOCUS_RING, HELP_CLASS, INPUT_CLASS, LABEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

const PIE = 'flex flex-wrap justify-end gap-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline *:flex-auto *:whitespace-nowrap sm:*:flex-none';

export function DatosModal({
  nombre,
  correo,
  onClose,
  onGuardar,
}: {
  nombre: string;
  correo: string;
  onClose: () => void;
  onGuardar: (nombre: string, correo: string) => void;
}) {
  const [valores, setValores] = useState({ nombre, correo });
  const [errores, setErrores] = useState<{ nombre?: string; correo?: string }>({});
  const sinCambios = valores.nombre.trim() === nombre && valores.correo.trim() === correo;

  const guardar = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const limpio = { nombre: valores.nombre.trim(), correo: valores.correo.trim() };
    const nuevos = {
      nombre: limpio.nombre ? undefined : 'Escribe tu nombre.',
      correo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio.correo) ? undefined : 'Escribe un correo válido.',
    };
    setErrores(nuevos);
    const primero = nuevos.nombre ? 'perfil-nombre-campo' : nuevos.correo ? 'perfil-correo' : null;
    if (primero) return document.getElementById(primero)?.focus();
    onGuardar(limpio.nombre, limpio.correo);
  };

  const campo = (clave: 'nombre' | 'correo') => ({
    value: valores[clave],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setValores((v) => ({ ...v, [clave]: event.target.value }));
      setErrores((e) => ({ ...e, [clave]: undefined }));
    },
    'aria-invalid': Boolean(errores[clave]),
    className: INPUT_CLASS,
  });

  return (
    <ModalBase tituloId="datos-titulo" onEscape={onClose}>
      <EncabezadoModal tituloId="datos-titulo" titulo="Editar mis datos" resumen="Se ven en el menú y en la bitácora" icono={<Pencil className="w-5 h-5" />} onClose={onClose} />
      <form noValidate onSubmit={guardar}>
        <div className="flex flex-col gap-3 px-4 sm:px-6 py-3">
          <Campo id="perfil-nombre-campo" label="Nombre completo" error={errores.nombre}>
            <input id="perfil-nombre-campo" data-foco-inicial autoComplete="name" aria-describedby={describe(errores.nombre && 'perfil-nombre-campo-error')} {...campo('nombre')} />
          </Campo>
          <Campo id="perfil-correo" label="Correo electrónico" error={errores.correo}>
            <input id="perfil-correo" type="email" autoComplete="email" aria-describedby={describe(errores.correo && 'perfil-correo-error')} {...campo('correo')} />
          </Campo>
        </div>
        <footer className={PIE}>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
            Cancelar
          </button>
          <button type="submit" disabled={sinCambios} className={PRIMARY_BUTTON_CLASS}>
            Guardar cambios
          </button>
        </footer>
      </form>
    </ModalBase>
  );
}

export function ContrasenaModal({ onClose, onGuardar }: { onClose: () => void; onGuardar: () => void }) {
  const [valor, setValor] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const cumple = valor.length >= CONTRASENA_MINIMA;

  const cambiar = (nuevo: string) => {
    setValor(nuevo);
    setError('');
    setAviso('');
  };

  const copiar = () => {
    navigator.clipboard?.writeText(valor).then(
      () => setAviso('Contraseña copiada.'),
      () => {
        // Para copiarla a mano tiene que verse.
        setVisible(true);
        setAviso('No se pudo copiar; selecciónala y cópiala a mano.');
      },
    );
  };

  return (
    <ModalBase tituloId="contrasena-titulo" onEscape={onClose}>
      <EncabezadoModal tituloId="contrasena-titulo" titulo="Cambiar contraseña" resumen="Genera una o escribe la tuya" icono={<KeyRound className="w-5 h-5" />} onClose={onClose} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (cumple) return onGuardar();
          setError(`La contraseña nueva debe tener al menos ${CONTRASENA_MINIMA} caracteres.`);
          document.getElementById('perfil-contrasena')?.focus();
        }}
      >
        <div className="flex flex-col gap-2.5 px-4 sm:px-6 py-3">
          <label htmlFor="perfil-contrasena" className={LABEL_CLASS}>
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              id="perfil-contrasena"
              data-foco-inicial
              type={visible ? 'text' : 'password'}
              autoComplete="new-password"
              spellCheck={false}
              value={valor}
              onChange={(event) => cambiar(event.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={describe('contrasena-regla', error && 'contrasena-error')}
              className={`${INPUT_CLASS} pr-12 font-mono`}
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-pressed={visible}
              aria-label="Mostrar contraseña"
              className={`absolute inset-y-0 right-0 inline-flex items-center justify-center w-11 rounded-btn ${HELP_CLASS} ${FOCUS_RING}`}
            >
              {visible ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
          <p id="contrasena-regla" className={`flex items-center gap-1.5 text-xs font-semibold ${cumple ? 'text-success dark:text-emerald-300' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
            <Check className={`w-3.5 h-3.5 shrink-0 ${cumple ? '' : 'opacity-40'}`} aria-hidden="true" />
            Al menos {CONTRASENA_MINIMA} caracteres · llevas {valor.length}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                cambiar(generarContrasena());
                setVisible(true);
              }}
              className={SECONDARY_BUTTON_CLASS}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Generar
            </button>
            <button type="button" onClick={copiar} disabled={!valor} className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-50 disabled:cursor-not-allowed`}>
              <Copy className="w-4 h-4" aria-hidden="true" />
              Copiar
            </button>
          </div>
          <p role="status" className={HELP_CLASS}>
            {aviso}
          </p>
          {error && (
            <p id="contrasena-error" role="alert" className="text-xs font-semibold text-error dark:text-rose-300">
              {error}
            </p>
          )}
        </div>
        <footer className={PIE}>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
            Cancelar
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            Guardar contraseña
          </button>
        </footer>
      </form>
    </ModalBase>
  );
}
