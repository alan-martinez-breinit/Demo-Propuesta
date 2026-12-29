import { diaCorto, diasEntre, HOY, sumarDias } from '../data/bitacoraData';
import { diasDesde, ESTADOS, estadoDe, rangoTexto, TIPOS } from '../data/noticiasData';
import type { NewsItem, NewsKind } from '../types';
import { DcaCard } from './DcaCard';
import { ESTILO_TIPO } from './noticiaEstilos';
import { FOCUS_RING, HELP_CLASS } from './usuarioEditStyles';

const menor = (a: string, b: string) => (a < b ? a : b);
const mayor = (a: string, b: string) => (a > b ? a : b);
const COLUMNAS = 'md:grid md:grid-cols-[minmax(12rem,23rem)_minmax(0,1fr)] md:items-center md:gap-3';

/** Cuándo sale cada aviso: una barra por noticia sobre los días, con la marca de hoy. */
export function NoticiasCalendario({ noticias, onEditar }: { noticias: NewsItem[]; onEditar: (noticia: NewsItem) => void }) {
  // Desde el primer aviso (hasta 4 semanas atrás) hasta el último (por lo menos una semana adelante).
  const inicio = mayor(noticias.reduce((dia, n) => menor(dia, n.desde), sumarDias(HOY, -7)), sumarDias(HOY, -28));
  const fin = menor(noticias.reduce((dia, n) => mayor(dia, n.hasta), sumarDias(HOY, 7)), sumarDias(HOY, 45));
  const dias = diasEntre(inicio, fin);
  const en = (dia: string) => (diasDesde(inicio, dia) / dias.length) * 100;
  const hoy = en(HOY) + 50 / dias.length;
  const marcas = dias.filter((_, i) => i % 7 === 0);

  return (
    <DcaCard className="p-3 sm:p-4 flex flex-col gap-2">
      <ul aria-label="Tipos de aviso" className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {(Object.keys(TIPOS) as NewsKind[]).map((tipo) => (
          <li key={tipo} className={`inline-flex items-center gap-1.5 ${HELP_CLASS}`}>
            <span aria-hidden="true" className={`w-3 h-3 rounded-sm ${ESTILO_TIPO[tipo].solido}`} />
            {TIPOS[tipo]}
          </li>
        ))}
        <li className={`inline-flex items-center gap-1.5 ${HELP_CLASS}`}>
          <span aria-hidden="true" className="w-3 h-3 rounded-sm bg-slate-300 dark:bg-slate-600" />
          Vencida o apagada
        </li>
      </ul>

      <div aria-hidden="true" className={COLUMNAS}>
        <span className="hidden md:block" />
        <div className="relative h-9 text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {marcas.map((dia) => (
            <span key={dia} className="absolute bottom-0 whitespace-nowrap" style={{ left: `${en(dia)}%` }}>
              {diaCorto(dia)}
            </span>
          ))}
          <span className="absolute top-0 -translate-x-1/2 px-1.5 rounded-pill bg-light-title dark:bg-dark-title text-white dark:text-dark-surface font-semibold" style={{ left: `${hoy}%` }}>
            Hoy
          </span>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
        {noticias.map((noticia) => {
          const estado = estadoDe(noticia);
          const { solido, suave, Icono } = ESTILO_TIPO[noticia.tipo];
          const desde = mayor(noticia.desde, inicio);
          const hasta = menor(noticia.hasta, fin);
          const barra =
            estado === 'vigente' ? solido : estado === 'programada' ? `border-2 border-dashed ${suave}` : 'bg-slate-300 dark:bg-slate-600';
          return (
            <li key={noticia.id}>
              <button
                type="button"
                onClick={() => onEditar(noticia)}
                title={`${noticia.titulo} · ${rangoTexto(noticia)}`}
                className={`w-full py-2 text-left rounded-input hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${COLUMNAS} ${FOCUS_RING}`}
              >
                <span className="flex items-start gap-2 min-w-0">
                  <Icono className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-light-title dark:text-dark-title">{noticia.titulo}</span>
                    <span className={`block ${HELP_CLASS}`}>
                      <span className="sr-only">{TIPOS[noticia.tipo]} · </span>
                      {ESTADOS[estado]} · {rangoTexto(noticia)}
                    </span>
                  </span>
                </span>
                <span aria-hidden="true" className="relative block h-6 mt-1 md:mt-0">
                  {marcas.map((dia) => (
                    <span key={dia} className="absolute inset-y-0 w-px bg-light-outline dark:bg-dark-outline" style={{ left: `${en(dia)}%` }} />
                  ))}
                  {desde <= hasta && (
                    <span className={`absolute top-1 h-4 rounded ${barra}`} style={{ left: `${en(desde)}%`, width: `${((diasDesde(desde, hasta) + 1) / dias.length) * 100}%` }} />
                  )}
                  <span className="absolute -inset-y-2 border-l-[1.5px] border-dashed border-light-title dark:border-dark-title" style={{ left: `${hoy}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={HELP_CLASS}>Elige un aviso para editarlo.</p>
    </DcaCard>
  );
}
