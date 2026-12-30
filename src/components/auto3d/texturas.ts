import { azar } from '../azar';
import { unitario } from './matematica';

/*
 * Mapas PBR generados por código, uno por capa de un arreglo de texturas: la normal del relieve en RGB y la
 * rugosidad en A. Capa 0: hojuelas de la pintura metálica; 1: dibujo del hule; 2: metal cepillado.
 */

const LADO = 128;

interface Mapa {
  relieve: (x: number, y: number) => number;
  rugosidad: (x: number, y: number) => number;
  fuerza: number;
}

function crearMapasPlanos(): Mapa[] {
  const r = azar(101);
  const hojuelas = Array.from({ length: LADO * LADO }, () => r());
  const grano = Array.from({ length: LADO * LADO }, () => r());
  const vetas = Array.from({ length: LADO }, () => r());
  const fraccion = (n: number) => n - Math.floor(n);
  const surco = (x: number, y: number) => {
    const u = x / LADO;
    const v = y / LADO;
    return fraccion(u * 4 + Math.abs(v - 0.5) * 1.6) < 0.16 || Math.abs(v - 0.5) < 0.025;
  };
  return [
    { relieve: (x, y) => hojuelas[y * LADO + x], rugosidad: (x, y) => 0.3 + 0.12 * grano[y * LADO + x], fuerza: 0.22 },
    { relieve: (x, y) => (surco(x, y) ? 0 : 1) + 0.12 * grano[y * LADO + x], rugosidad: (x, y) => (surco(x, y) ? 0.95 : 0.78 + 0.1 * grano[y * LADO + x]), fuerza: 1.4 },
    { relieve: (x, y) => vetas[y] + 0.12 * grano[y * LADO + x], rugosidad: (_, y) => 0.2 + 0.2 * vetas[y], fuerza: 0.5 },
  ];
}

export function crearTexturas(gl: WebGL2RenderingContext) {
  const mapas = crearMapasPlanos();
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, textura);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(LADO) + 1, gl.RGBA8, LADO, LADO, mapas.length);
  mapas.forEach((mapa, capa) => {
    const datos = new Uint8Array(LADO * LADO * 4);
    for (let y = 0; y < LADO; y++) {
      for (let x = 0; x < LADO; x++) {
        const dx = mapa.relieve((x + 1) % LADO, y) - mapa.relieve((x + LADO - 1) % LADO, y);
        const dy = mapa.relieve(x, (y + 1) % LADO) - mapa.relieve(x, (y + LADO - 1) % LADO);
        const n = unitario([-dx * mapa.fuerza, -dy * mapa.fuerza, 1]);
        datos.set([(n[0] * 0.5 + 0.5) * 255, (n[1] * 0.5 + 0.5) * 255, (n[2] * 0.5 + 0.5) * 255, mapa.rugosidad(x, y) * 255], (y * LADO + x) * 4);
      }
    }
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, capa, LADO, LADO, 1, gl.RGBA, gl.UNSIGNED_BYTE, datos);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return textura;
}
