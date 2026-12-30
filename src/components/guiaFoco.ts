import { useEffect, useState } from 'react';

export interface Caja {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** El primero que se vea: algunas pantallas tienen una versión para escritorio y otra para celular. */
function buscar(ancla: string): HTMLElement | null {
  const todos = Array.from(document.querySelectorAll<HTMLElement>(`[data-guia="${ancla}"]`));
  return todos.find((el) => el.getBoundingClientRect().width > 0) ?? null;
}

/** Deja el elemento justo debajo de la barra superior. Lo que no está en la pantalla (menú, asistente) no se mueve. */
function acercar(el: HTMLElement) {
  if (el.tagName === 'MAIN') {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  if (!el.closest('main')) return;
  const tope = document.querySelector('[data-guia-tope]')?.getBoundingClientRect().bottom ?? 0;
  window.scrollBy({ top: el.getBoundingClientRect().top - tope - 12, behavior: 'instant' });
}

/** Sigue al elemento señalado y devuelve su caja, recortada a la pantalla. */
export function useCajaGuia(ancla: string | null): Caja | null {
  const [caja, setCaja] = useState<Caja | null>(null);

  useEffect(() => {
    setCaja(null);
    if (!ancla) return;
    let acercado = false;
    let anterior = '';
    const medir = () => {
      const el = buscar(ancla);
      let nueva: Caja | null = null;
      if (el) {
        // La pantalla puede tardar un momento en pintarse: se acerca la primera vez que aparece.
        if (!acercado) {
          acercado = true;
          acercar(el);
          // En el teléfono algunas tarjetas empiezan plegadas: se abren para ver lo que se explica.
          const plegado = el.querySelector<HTMLButtonElement>('button[data-plegar][aria-expanded="false"]');
          if (plegado?.offsetParent) plegado.click();
        }
        const r = el.getBoundingClientRect();
        const top = Math.max(4, r.top - 6);
        const left = Math.max(4, r.left - 6);
        const bottom = Math.min(window.innerHeight - 4, r.bottom + 6);
        const right = Math.min(document.documentElement.clientWidth - 4, r.right + 6);
        if (bottom - top > 12 && right - left > 12) nueva = { top, left, width: right - left, height: bottom - top };
      }
      const firma = JSON.stringify(nueva);
      if (firma === anterior) return;
      anterior = firma;
      setCaja(nueva);
    };
    const primera = window.setTimeout(medir, 30);
    const reloj = window.setInterval(medir, 150);
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => {
      window.clearTimeout(primera);
      window.clearInterval(reloj);
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', medir, true);
    };
  }, [ancla]);

  return caja;
}

/** Dónde poner la tarjeta para no tapar lo señalado: abajo, a un lado, arriba o, si no cabe, en una esquina. */
export function ubicarTarjeta(caja: Caja | null, ancho: number, alto: number): { top: number; left: number } {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const dentro = (valor: number, maximo: number) => Math.min(Math.max(valor, 8), Math.max(8, maximo - 8));
  if (!caja) return { top: dentro((vh - alto) / 2, vh - alto), left: dentro((vw - ancho) / 2, vw - ancho) };
  if (caja.top + caja.height + 12 + alto <= vh - 8) return { top: caja.top + caja.height + 12, left: dentro(caja.left, vw - ancho) };
  if (caja.left + caja.width + 12 + ancho <= vw - 8) return { top: dentro(caja.top, vh - alto), left: caja.left + caja.width + 12 };
  if (caja.left - 12 - ancho >= 8) return { top: dentro(caja.top, vh - alto), left: caja.left - 12 - ancho };
  if (caja.top - 12 - alto >= 8) return { top: caja.top - 12 - alto, left: dentro(caja.left, vw - ancho) };
  return { top: dentro(vh - alto - 16, vh - alto), left: dentro(vw - ancho - 16, vw - ancho) };
}
