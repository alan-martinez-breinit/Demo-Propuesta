import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DealershipAccount } from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function CuentasView({
  accounts,
  onNotify,
}: {
  accounts: DealershipAccount[];
  onNotify: (msg: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('Todas');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      const okQ = !q || a.nombre.toLowerCase().includes(q) || a.codigo.toLowerCase().includes(q);
      const okR = region === 'Todas' || a.region === region;
      return okQ && okR;
    });
  }, [accounts, search, region]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Cuentas de Concesionarios
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Directorio de conectores activos en la red de concesionarios BITAM.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar concesionario o código..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-input bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
          />
        </div>
        <select
          aria-label="Filtrar cuentas por región"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="min-h-[42px] px-3 rounded-input bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
        >
          <option value="Todas">Todas las regiones</option>
          <option value="Norte">Norte</option>
          <option value="Centro">Centro</option>
          <option value="Bajío">Bajío</option>
          <option value="Occidente">Occidente</option>
          <option value="Sur">Sur</option>
        </select>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
        {filtered.map((acc) => (
          <DcaCard key={acc.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div>
                <p className="font-mono text-xs font-semibold text-light-secondary dark:text-dark-primary">
                  {acc.codigo} · {acc.region}
                </p>
                <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title mt-0.5">
                  {acc.nombre}
                </h2>
              </div>
              <StatusPill status={acc.estado} />
            </div>

            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1">
              <span>{acc.grupo} · {acc.conector}</span>
              <span className="font-mono tabular-nums">Últ. sync: {acc.ultimaSincronizacion} · {acc.cubosActivos} cubos</span>
            </div>

            <div className="pt-2 border-t border-light-outline dark:border-dark-outline flex justify-end">
              <button
                type="button"
                onClick={() => onNotify(`Diagnóstico ejecutado para ${acc.nombre} (${acc.codigo}).`)}
                className="min-h-[38px] px-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors"
              >
                Probar conexión
              </button>
            </div>
          </DcaCard>
        ))}
      </div>
    </div>
  );
}
