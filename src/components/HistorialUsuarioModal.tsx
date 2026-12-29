import { diaLargo, esFallido, EVENTOS, momentoTexto, type Registro } from '../data/bitacoraData';
import { inicialesCliente } from '../data/cuentasData';
import { EncabezadoModal, ModalBase } from './modalShared';
import { HELP_CLASS } from './usuarioEditStyles';

/** Lo que hizo una persona en el período: resumen y línea de tiempo por día. */
export function HistorialUsuarioModal({ nombre, registros, periodo, onClose }: { nombre: string; registros: Registro[]; periodo: string; onClose: () => void }) {
  const dias = [...new Set(registros.map((r) => r.momento.slice(0, 10)))];
  const ips = new Set(registros.map((r) => r.ip)).size;
  const navegadores = new Set(registros.map((r) => r.navegador)).size;
  const resumen = [
    { etiqueta: 'Accesos', valor: registros.filter((r) => r.evento === 'login_success').length },
    { etiqueta: 'Fallidos y bloqueos', valor: registros.filter((r) => esFallido(r.evento)).length },
    { etiqueta: 'Pantallas abiertas', valor: registros.filter((r) => r.evento === 'navigation').length },
    { etiqueta: 'Última actividad', valor: registros[0] ? momentoTexto(registros[0].momento).slice(0, -3) : '—' },
  ];

  return (
    <ModalBase tituloId="historial-titulo" onEscape={onClose} className="w-[min(40rem,calc(100vw-1rem))] h-[min(40rem,calc(100dvh-1rem))]">
      <div className="h-full flex flex-col">
        <EncabezadoModal tituloId="historial-titulo" titulo={`Historial de ${nombre}`} resumen={periodo} iniciales={inicialesCliente(nombre)} onClose={onClose} />
        {/* Con el foco aquí se puede recorrer la línea de tiempo con las flechas. */}
        <div tabIndex={0} className="flex-1 min-h-0 overflow-y-auto dca-scroll px-4 sm:px-6 py-4 flex flex-col gap-3">
          {registros.length === 0 ? (
            <p className={`${HELP_CLASS} py-8 text-center`}>No tiene movimientos en este período.</p>
          ) : (
            <>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {resumen.map((dato) => (
                  <div key={dato.etiqueta} className="rounded-input border border-light-outline dark:border-dark-outline px-3 py-2">
                    <dt className={HELP_CLASS}>{dato.etiqueta}</dt>
                    <dd className="text-sm font-bold text-light-title dark:text-dark-title">{dato.valor}</dd>
                  </div>
                ))}
              </dl>
              <p className={HELP_CLASS}>
                {registros.length} movimientos desde {ips} {ips === 1 ? 'IP' : 'IPs'} y {navegadores} {navegadores === 1 ? 'navegador' : 'navegadores'}.
              </p>
              {dias.map((dia) => (
                <section key={dia} className="flex flex-col gap-1">
                  <h3 className="text-xs font-bold text-light-title dark:text-dark-title">{diaLargo(dia)}</h3>
                  <ul className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline rounded-input border border-light-outline dark:border-dark-outline">
                    {registros
                      .filter((r) => r.momento.startsWith(dia))
                      .map((r) => (
                        <li key={r.id} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2 px-3 py-1.5">
                          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{r.momento.slice(11, 19)}</span>
                          <span className="min-w-0">
                            <span className={`block text-[13px] font-semibold ${esFallido(r.evento) ? 'text-error dark:text-rose-300' : 'text-light-title dark:text-dark-title'}`}>{r.detalle || EVENTOS[r.evento]}</span>
                            <span className={HELP_CLASS}>
                              {r.ip} · {r.navegador}
                            </span>
                          </span>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </ModalBase>
  );
}
