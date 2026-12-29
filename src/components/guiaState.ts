import { useCallback, useEffect, useState } from 'react';
import type { RouteId } from '../types';

const CLAVE = 'dca-guia-v1';
const CLAVE_SESION = 'dca-guia-sesion';

interface Guardado {
  /** «No abrir al iniciar sesión». */
  oculta: boolean;
  /** Secciones ya recorridas. */
  vistas: RouteId[];
}

function leer(): Guardado {
  try {
    const dato = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    return { oculta: dato.oculta === true, vistas: Array.isArray(dato.vistas) ? dato.vistas : [] };
  } catch {
    return { oculta: false, vistas: [] };
  }
}

export function useGuiaBienvenida() {
  const [guardado, setGuardado] = useState(leer);
  const [abierta, setAbierta] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(guardado));
    } catch {
      // Sin almacenamiento la elección solo dura lo que dure la página.
    }
  }, [guardado]);

  // Al entrar se abre sola, una vez por sesión, salvo que la persona haya pedido que no.
  useEffect(() => {
    let salir = false;
    try {
      salir = !leer().oculta && sessionStorage.getItem(CLAVE_SESION) === null;
    } catch {
      salir = false;
    }
    if (!salir) return;
    const espera = window.setTimeout(() => {
      try {
        sessionStorage.setItem(CLAVE_SESION, '1');
      } catch {
        // Nada que recordar.
      }
      setAbierta(true);
    }, 600);
    return () => window.clearTimeout(espera);
  }, []);

  const marcarVista = useCallback((ruta: RouteId) => {
    setGuardado((g) => (g.vistas.includes(ruta) ? g : { ...g, vistas: [...g.vistas, ruta] }));
  }, []);

  return {
    abierta,
    abrir: () => setAbierta(true),
    cerrar: () => setAbierta(false),
    /** Después de cerrar sesión, el siguiente ingreso vuelve a enseñarla. */
    alVolverAIngresar: () => {
      if (!guardado.oculta) setAbierta(true);
    },
    oculta: guardado.oculta,
    setOculta: (oculta: boolean) => setGuardado((g) => ({ ...g, oculta })),
    vistas: guardado.vistas,
    marcarVista,
  };
}
