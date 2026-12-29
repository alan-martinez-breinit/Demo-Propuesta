import { useState } from 'react';
import { estadoDe, type EstadoNoticia } from '../data/noticiasData';
import type { NewsItem, NewsKind } from '../types';

export interface NoticiasFiltros {
  busqueda: string;
  /** Vacío = todos. */
  estados: EstadoNoticia[];
  tipos: NewsKind[];
}

const SIN_FILTROS: NoticiasFiltros = { busqueda: '', estados: [], tipos: [] };

export const hayFiltrosNoticias = (f: NoticiasFiltros) => Boolean(f.busqueda || f.estados.length || f.tipos.length);

export function filtrarNoticias(noticias: NewsItem[], f: NoticiasFiltros): NewsItem[] {
  const texto = f.busqueda.trim().toLowerCase();
  return noticias.filter(
    (n) =>
      (!texto || `${n.titulo} ${n.texto}`.toLowerCase().includes(texto)) &&
      (f.estados.length === 0 || f.estados.includes(estadoDe(n))) &&
      (f.tipos.length === 0 || f.tipos.includes(n.tipo)),
  );
}

export function useNoticiasState() {
  const [filters, setFilters] = useState<NoticiasFiltros>(SIN_FILTROS);
  const [vista, setVista] = useState<'tarjetas' | 'calendario'>('tarjetas');
  return {
    filters,
    patchFilters: (patch: Partial<NoticiasFiltros>) => setFilters((prev) => ({ ...prev, ...patch })),
    clearFilters: () => setFilters(SIN_FILTROS),
    vista,
    setVista,
  };
}

export type NoticiasState = ReturnType<typeof useNoticiasState>;
