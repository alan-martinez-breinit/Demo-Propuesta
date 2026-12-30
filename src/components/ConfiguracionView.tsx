import { useEffect, useState } from 'react';
import { BellRing, Check } from 'lucide-react';
import type { TemaElegido, UserPreferences } from '../types';
import { DcaCard } from './DcaCard';
import { FilaInterruptor } from './modalShared';
import { HELP_CLASS, LABEL_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

const TITULO = 'font-title text-base font-bold text-light-title dark:text-dark-title';
const BORDE = 'border-light-outline dark:border-dark-outline';

const TEMAS: { id: TemaElegido; titulo: string; ayuda: string }[] = [
  { id: 'claro', titulo: 'Claro', ayuda: 'Para oficinas con mucha luz.' },
  { id: 'oscuro', titulo: 'Oscuro', ayuda: 'Cansa menos con poca luz.' },
  { id: 'sistema', titulo: 'Sistema', ayuda: 'Sigue el tema de tu equipo.' },
];

/** Miniatura de la pantalla en claro u oscuro; «Sistema» muestra mitad y mitad. */
function Miniatura({ tema }: { tema: TemaElegido }) {
  const mitad = (oscuro: boolean) => (
    <span className={`flex-1 flex flex-col gap-1.5 p-2 ${oscuro ? 'bg-[#0b1220]' : 'bg-[#eef1f6]'}`}>
      <span className={`h-2 w-2/3 rounded-pill ${oscuro ? 'bg-[#3b4a6b]' : 'bg-[#b9c4d8]'}`} />
      <span className={`flex-1 rounded-sm ${oscuro ? 'bg-[#16213a]' : 'bg-white'}`} />
    </span>
  );
  return (
    <span aria-hidden="true" className={`flex flex-1 min-h-16 sm:min-h-20 w-full overflow-hidden rounded-btn border ${BORDE}`}>
      <span className={`w-3.5 shrink-0 ${tema === 'oscuro' ? 'bg-[#1b2846]' : 'bg-[#092f87]'}`} />
      {tema !== 'oscuro' && mitad(false)}
      {tema !== 'claro' && mitad(true)}
    </span>
  );
}

function Encabezado({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <header className={`px-4 sm:px-5 pt-4 pb-3 border-b ${BORDE}`}>
      <h2 className={TITULO}>{titulo}</h2>
      <p className={HELP_CLASS}>{detalle}</p>
    </header>
  );
}

export function ConfiguracionView({
  tema,
  onTema,
  preferences,
  onChangePreferences,
  userEmail,
}: {
  tema: TemaElegido;
  onTema: (tema: TemaElegido) => void;
  preferences: UserPreferences;
  onChangePreferences: (next: UserPreferences) => void;
  userEmail: string;
}) {
  // Cuenta los cambios para enseñar «Guardado» un momento después de cada uno.
  const [cambios, setCambios] = useState(0);
  const [guardado, setGuardado] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  useEffect(() => {
    if (cambios === 0) return;
    setGuardado(true);
    const t = window.setTimeout(() => setGuardado(false), 2500);
    return () => window.clearTimeout(t);
  }, [cambios]);

  const cambiar = (patch: Partial<UserPreferences>) => {
    onChangePreferences({ ...preferences, ...patch });
    setCambios((n) => n + 1);
  };

  const soportado = 'Notification' in window;
  // Si el navegador retiró el permiso, el interruptor no puede seguir encendido.
  const avisosEncendidos = preferences.avisosNavegador && soportado && Notification.permission === 'granted';

  const alternarAvisos = async () => {
    setAviso(null);
    if (avisosEncendidos) return cambiar({ avisosNavegador: false });
    if (!soportado) return setAviso({ ok: false, texto: 'Este navegador no permite notificaciones.' });
    if ((await Notification.requestPermission()) !== 'granted') {
      return setAviso({ ok: false, texto: 'El navegador no dio permiso. Puedes permitirlo desde el candado junto a la dirección.' });
    }
    cambiar({ avisosNavegador: true });
  };

  const probarAviso = () => {
    try {
      new Notification('DCA · Aviso de prueba', { body: 'Así te avisaremos de las alertas nuevas.' });
      setAviso({ ok: true, texto: 'Enviamos el aviso de prueba. Si no aparece, revisa que Windows no esté en «No molestar».' });
    } catch {
      setAviso({ ok: false, texto: 'El navegador no dejó crear el aviso.' });
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 min-h-7">
        <p className={HELP_CLASS}>Los cambios se guardan solos, y solo en este navegador.</p>
        <p role="status" className="text-xs font-semibold text-success dark:text-emerald-300">
          {guardado && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-success-container dark:bg-emerald-950/60">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Guardado
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-5 lg:grid-cols-2">
        <DcaCard guia="apariencia" className="flex flex-col">
          <Encabezado titulo="Apariencia" detalle="Cómo se ve la plataforma" />
          <fieldset className="flex flex-1 flex-col p-4 sm:p-5">
            <legend className="sr-only">Tema</legend>
            <div className="grid flex-1 grid-cols-3 gap-2 sm:gap-3">
              {TEMAS.map((opcion) => (
                <label key={opcion.id} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="tema"
                    className="peer sr-only"
                    checked={tema === opcion.id}
                    onChange={() => {
                      onTema(opcion.id);
                      setCambios((n) => n + 1);
                    }}
                  />
                  <span className={`flex h-full flex-col gap-2 p-1.5 sm:p-2.5 rounded-input border-2 transition-colors peer-checked:border-light-primary dark:peer-checked:border-dark-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring ${BORDE}`}>
                    <Miniatura tema={opcion.id} />
                    <span className="flex items-center justify-between gap-2">
                      <span className={LABEL_CLASS}>{opcion.titulo}</span>
                      {tema === opcion.id && <Check className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />}
                    </span>
                    <span className={`max-sm:sr-only ${HELP_CLASS}`}>{opcion.ayuda}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </DcaCard>

        <DcaCard guia="avisos" className="flex flex-col">
          <Encabezado titulo="Notificaciones" detalle="Qué te avisamos y por dónde" />
          <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5 [&>div]:flex-1">
            <FilaInterruptor
              id="aviso-navegador"
              titulo="Notificaciones del navegador"
              detalle="Alertas y reportes nuevos, con la pestaña abierta en segundo plano."
              encendido={avisosEncendidos}
              onToggle={alternarAvisos}
            />
            {avisosEncendidos && (
              <button type="button" onClick={probarAviso} className={`self-start ${SECONDARY_BUTTON_CLASS}`}>
                <BellRing className="w-4 h-4" aria-hidden="true" />
                Enviar aviso de prueba
              </button>
            )}
            <p role="status" className="empty:hidden">
              {aviso && (
                <span
                  className={`block px-3 py-2 rounded-input text-xs leading-relaxed ${
                    aviso.ok ? 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {aviso.texto}
                </span>
              )}
            </p>
            <FilaInterruptor
              id="aviso-plataforma"
              titulo="Avisos prioritarios en la plataforma"
              detalle="Se muestran dentro de la consola."
              encendido={preferences.alertasCriticasPush}
              onToggle={() => cambiar({ alertasCriticasPush: !preferences.alertasCriticasPush })}
            />
            <FilaInterruptor
              id="aviso-correo"
              titulo="Correo de alertas críticas"
              detalle={`Llega a ${userEmail}`}
              encendido={preferences.emailAlertas}
              onToggle={() => cambiar({ emailAlertas: !preferences.emailAlertas })}
            />
            <FilaInterruptor
              id="aviso-resumen"
              titulo="Resumen diario por correo"
              detalle="Las cargas ETL del día, a las 07:30."
              encendido={preferences.resumenDiario}
              onToggle={() => cambiar({ resumenDiario: !preferences.resumenDiario })}
            />
          </div>
        </DcaCard>
      </div>
    </>
  );
}
