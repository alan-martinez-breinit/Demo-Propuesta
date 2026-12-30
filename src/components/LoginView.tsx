import React, { useEffect, useId, useState } from 'react';
import { ArrowRight, Cpu, Database, Eye, EyeOff, Lock, Mail, ShieldHalf } from 'lucide-react';
import { AutoEnMovimiento } from './AutoEnMovimiento';
import { Logo } from './Logo';
import { CieloDeNoche } from './PaisajeDeNoche';

const CAMPO =
  'block w-full min-h-12 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container pl-10 pr-4 text-base sm:text-sm font-semibold text-light-title dark:text-dark-title placeholder:font-normal placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-focus-ring';
const ETIQUETA = 'text-xs font-bold uppercase tracking-wide text-light-title dark:text-dark-title';
const ENLACE =
  'rounded-btn font-semibold text-blue-700 dark:text-blue-400 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring';
const ICONO_CAMPO = 'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant';

/** Pantalla de acceso, como la del sistema real y con un auto rodando de fondo. En el demo no se valida nada. */
export function LoginView({ onEntrar }: { onEntrar: () => void }) {
  const [correo, setCorreo] = useState('c.mendoza@dca-bitam.mx');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [aviso, setAviso] = useState('');
  const idCorreo = useId();
  const idClave = useId();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sinSolicitudes = () => setAviso('En el demo no se envían solicitudes de acceso.');

  return (
    <main className="min-h-dvh flex flex-col lg:flex-row bg-[#040d1a]">
      <section className="relative overflow-hidden flex flex-col gap-2 sm:gap-3 lg:gap-5 px-6 pt-4 pb-6 sm:px-10 sm:pt-8 sm:pb-8 lg:w-7/12 lg:px-10 lg:pt-8 lg:pb-0 xl:px-16 xl:pt-10 bajo:pt-6 bajo:gap-3 bg-linear-to-b from-[#08183a] via-[#040b23] to-[#020714] text-white">
        <CieloDeNoche />

        <header className="relative flex items-center justify-between gap-3">
          <p className="flex items-center gap-3 min-w-0">
            <Logo blanco className="w-10 h-10" />
            <span className="font-headline text-base sm:text-xl font-bold leading-tight">
              DCA <span className="font-normal text-blue-300">Estadísticas de Cargas Diarias</span>
            </span>
          </p>
          <p className="hidden xl:flex shrink-0 items-center gap-2 rounded-pill border border-blue-500/30 bg-blue-950/60 px-3 py-1.5 text-xs text-blue-200">
            <span aria-hidden="true" className="size-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
            Sistemas Operativos: 100% Sincronizados
          </p>
        </header>

        <div className="relative max-w-2xl lg:mt-6 bajo:mt-2">
          <p className="hidden sm:inline-flex items-center gap-2 mb-4 lg:mb-6 rounded-md border border-blue-400/20 bg-blue-500/10 px-3 py-1 bajo:mb-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
            <Cpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Inteligencia de Negocios Automotriz Empresarial v1.0
          </p>
          <h1 className="font-headline text-[1.65rem] leading-[1.15] font-bold tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl xl:leading-[1.1] bajo:text-4xl bajo:leading-[1.15]">
            Inteligencia de negocio para tu red de{' '}
            <span className="bg-linear-to-r from-blue-400 via-blue-200 to-indigo-300 bg-clip-text text-transparent">concesionarios.</span>
          </h1>
          <p className="hidden lg:block mt-5 bajo:mt-3 text-lg bajo:text-base leading-relaxed text-slate-300">
            Monitorea las cargas diarias de tus concesionarios: ejecuciones, fallas, tiempos y cargas de noche en un solo lugar.
          </p>
        </div>

        {/* La toma llena lo que queda del panel, de orilla a orilla; en escritorio el pie va en su franja de abajo. */}
        <div className="relative -mx-6 sm:-mx-10 xl:-mx-16 lg:flex-1 lg:flex lg:flex-col">
          <div className="py-2 lg:pt-4 lg:pb-0 lg:flex-1 lg:flex lg:flex-col lg:min-h-56">
            <AutoEnMovimiento />
          </div>
          <footer className="hidden lg:flex flex-wrap items-center justify-between gap-4 bg-black px-10 xl:px-16 py-4 bajo:py-3 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              Conectado a tus sistemas de ventas e industria
            </p>
            <p>Soporte Técnico • Estado del Servidor</p>
          </footer>
        </div>
      </section>

      <section className="relative -mt-6 lg:mt-0 flex flex-1 flex-col justify-between rounded-t-3xl lg:rounded-none lg:w-5/12 lg:flex-none bg-light-surface dark:bg-dark-surface px-6 pt-3 pb-3 sm:px-12 sm:pt-8 sm:pb-6 lg:p-10 xl:p-16 bajo:py-6">
        <p className="self-end inline-flex items-center gap-1.5 rounded-pill border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldHalf className="w-3 h-3" aria-hidden="true" />
          Conexión segura SSL
        </p>

        <div className="m-auto w-full max-w-md py-2 sm:py-8">
          <h2 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-title dark:text-dark-title">Bienvenido de nuevo</h2>
          <p className="mt-1 mb-3 sm:mt-2 sm:mb-8 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Ingresa tus credenciales para acceder al panel analítico.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onEntrar();
            }}
            className="flex flex-col gap-4 sm:gap-5"
          >
            <div className="flex flex-col gap-2">
              <label htmlFor={idCorreo} className={ETIQUETA}>
                Correo
              </label>
              <span className="relative">
                <Mail className={ICONO_CAMPO} aria-hidden="true" />
                <input id={idCorreo} type="email" required autoComplete="off" value={correo} onChange={(e) => setCorreo(e.target.value)} className={CAMPO} />
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                <label htmlFor={idClave} className={ETIQUETA}>
                  Contraseña
                </label>
                <button type="button" onClick={sinSolicitudes} className={`min-h-6 text-xs ${ENLACE}`}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <span className="relative">
                <Lock className={ICONO_CAMPO} aria-hidden="true" />
                <input
                  id={idClave}
                  type={verClave ? 'text' : 'password'}
                  autoComplete="off"
                  placeholder="En el demo no hace falta"
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  className={`${CAMPO} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setVerClave((v) => !v)}
                  aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-btn text-light-on-surface-variant dark:text-dark-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  {verClave ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </span>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus-ring dark:ring-offset-dark-surface transition-colors"
            >
              Iniciar sesión
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-3 sm:mt-6 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ¿Necesitas acceso?{' '}
            <button type="button" onClick={sinSolicitudes} className={`min-h-6 underline ${ENLACE}`}>
              Contacta a tu administrador
            </button>
            .
          </p>
          <p role="status" className="mt-1 sm:mt-2 min-h-5 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {aviso}
          </p>
        </div>

        <p className="border-t border-light-outline dark:border-dark-outline pt-3 sm:pt-5 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          © 2026 DCA • Uso interno y confidencial
        </p>
      </section>
    </main>
  );
}
