/** Azar con semilla (mulberry32): la misma semilla da siempre la misma serie, entre `min` y `max`. */
export function azar(semilla: number) {
  let estado = semilla;
  return (min = 0, max = 1) => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}
