import React, { useEffect, useRef } from 'react';
import { crearEscena, type Anclas } from './escena';

export interface PropiedadesAuto3D {
  /** Se llama si no hay forma de dibujar en 3D, para mostrar el auto plano. */
  alFallar: () => void;
}

const mover = (elemento: HTMLElement | null, [x, y]: [number, number]) => {
  if (elemento) elemento.style.transform = `translate(${x}px, ${y}px)`;
};

/**
 * El auto en 3D sobre un lienzo WebGL2. Los faros, sus destellos y la sombra de contacto son elementos que
 * siguen al auto moviéndose con `transform`. Se carga aparte, solo cuando se muestra el login.
 */
export default function Auto3D({ alFallar }: PropiedadesAuto3D) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const faro = useRef<HTMLSpanElement>(null);
  const calavera = useRef<HTMLSpanElement>(null);
  const contacto = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tela = lienzo.current;
    if (!tela) return;
    let escena: ReturnType<typeof crearEscena>;
    try {
      escena = crearEscena(tela);
    } catch (error) {
      console.warn('Sin auto en 3D:', error);
      alFallar();
      return;
    }
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let reloj = 0;
    let entrada = quieto ? 10 : 0;
    let anterior = 0;
    let cuadro = 0;

    const colocar = (anclas: Anclas | null) => {
      if (!anclas) return;
      mover(faro.current, anclas.faro);
      mover(calavera.current, anclas.calavera);
      const sombra = contacto.current;
      if (!sombra) return;
      const ancho = anclas.unidad * 8;
      const alto = anclas.unidad * 0.42;
      sombra.style.width = `${ancho}px`;
      sombra.style.height = `${alto}px`;
      mover(sombra, [anclas.suelo[0] - ancho / 2, anclas.suelo[1] - alto / 2]);
    };
    const pintar = () => colocar(escena.dibujar(reloj, entrada));
    const paso = (ahora: number) => {
      const transcurrido = anterior ? Math.min((ahora - anterior) / 1000, 0.1) : 0;
      anterior = ahora;
      reloj += transcurrido;
      entrada += transcurrido;
      pintar();
      cuadro = requestAnimationFrame(paso);
    };
    const observador = new ResizeObserver(pintar);
    observador.observe(tela);
    tela.addEventListener('webglcontextlost', alFallar);
    pintar();
    // Con «reducir movimiento» queda un cuadro fijo y no se pide ninguno más.
    if (!quieto) cuadro = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      tela.removeEventListener('webglcontextlost', alFallar);
      escena.destruir();
    };
  }, [alFallar]);

  return (
    <div className="absolute -left-[6%] -top-[12%] w-[112%] h-[120%]">
      <span ref={contacto} className="absolute left-0 top-0 rounded-full bg-[radial-gradient(closest-side,rgb(0_0_0/0.8),transparent)]" />
      <canvas ref={lienzo} className="relative block w-full h-full" />
      {/* Haz, resplandor y destello anamórfico del faro, anclados a su punto. */}
      <span ref={faro} className="absolute left-0 top-0 mix-blend-screen">
        <span className="absolute left-0 -top-[7cqh] w-[34cqw] h-[14cqh] bg-linear-to-r from-amber-100/55 to-transparent [clip-path:polygon(0_44%,100%_0,100%_100%,0_56%)]" />
        <span className="absolute -left-[4cqw] -top-[2cqw] w-[8cqw] h-[4cqw] bg-[radial-gradient(closest-side,#fffbeb,rgb(253_230_138/0.35)_45%,transparent)]" />
        <span className="absolute -left-[38cqw] -top-px w-[76cqw] h-0.5 bg-linear-to-r from-transparent via-sky-300/80 to-transparent" />
        <span className="absolute -left-[12cqw] -top-[3px] w-[24cqw] h-1.5 bg-[radial-gradient(closest-side,#ffffff,transparent)]" />
      </span>
      <span ref={calavera} className="absolute left-0 top-0 mix-blend-screen">
        <span className="absolute -left-[3cqw] -top-[1.5cqw] w-[6cqw] h-[3cqw] bg-[radial-gradient(closest-side,rgb(251_113_133/0.9),transparent)]" />
        <span className="absolute -left-[20cqw] -top-px w-[20cqw] h-0.5 bg-linear-to-r from-transparent to-rose-300/80" />
      </span>
    </div>
  );
}
