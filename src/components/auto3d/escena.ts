import { ELEVACION } from '../LuzDireccional';
import { crearMalla, EJES, FLOTANTES_POR_VERTICE, HUESO } from './mallas';
import { aplastarEnSuelo, girarEnEje, girarY, identidad, multiplicar, perspectiva, transformar, trasladar, unitario, type Matriz, type Vector } from './matematica';
import { PINTADO, SOMBRA, VERTICES } from './sombreadores';
import { crearTexturas } from './texturas';

const inclinacion = (ELEVACION * Math.PI) / 180;
/** Hacia la luna: a su altura, adelante del auto y un poco hacia quien mira. */
const LUNA: Vector = unitario([Math.cos(inclinacion) * 0.9, Math.sin(inclinacion), Math.cos(inclinacion) * 0.45]);

/** Cámara de lente larga, algo elevada. La lente va descentrada para que el suelo caiga sobre el camino. */
const CAMARA: Vector = [-0.11, 3.2, 22];
/** Baja el encuadre para que las ruedas de este lado (z ≈ 1.3) pisen la línea del camino. */
const APOYO = 0.19;
const CERCA = 10;
const REDUCCION = CERCA / CAMARA[2];
const PROYECCION = multiplicar(
  perspectiva(-4.48 * REDUCCION, 4.48 * REDUCCION, (-0.272 - APOYO - CAMARA[1]) * REDUCCION, (2.608 - APOYO - CAMARA[1]) * REDUCCION, CERCA, 40),
  trasladar(-CAMARA[0], -CAMARA[1], -CAMARA[2]),
);

/** Dónde quedan en el lienzo (px CSS) las cosas que se dibujan por fuera de él. */
export interface Anclas {
  faro: [number, number];
  calavera: [number, number];
  suelo: [number, number];
  /** Píxeles que mide una unidad de la escena. */
  unidad: number;
}

function crearPrograma(gl: WebGL2RenderingContext, fragmento: string) {
  const programa = gl.createProgram();
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, fragmento]] as const) {
    const parte = gl.createShader(tipo)!;
    gl.shaderSource(parte, fuente);
    gl.compileShader(parte);
    if (!gl.getShaderParameter(parte, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(parte) ?? 'No compila');
    gl.attachShader(programa, parte);
    gl.deleteShader(parte);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa) ?? 'No enlaza');
  const uniforme = (nombre: string) => gl.getUniformLocation(programa, nombre);
  return { programa, huesos: uniforme('uHuesos'), modelo: uniforme('uModelo'), vista: uniforme('uVista'), uniforme };
}

export function crearEscena(lienzo: HTMLCanvasElement) {
  const gl = lienzo.getContext('webgl2', { premultipliedAlpha: true, antialias: true, stencil: true });
  if (!gl) throw new Error('Este navegador no tiene WebGL2');

  const pintado = crearPrograma(gl, PINTADO);
  const sombra = crearPrograma(gl, SOMBRA);
  const malla = crearMalla();
  const arreglo = gl.createVertexArray();
  gl.bindVertexArray(arreglo);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, malla.vertices, gl.STATIC_DRAW);
  [3, 3, 3, 4].reduce((desde, partes, atributo) => {
    gl.enableVertexAttribArray(atributo);
    gl.vertexAttribPointer(atributo, partes, gl.FLOAT, false, FLOTANTES_POR_VERTICE * 4, desde * 4);
    return desde + partes;
  }, 0);
  const indices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, malla.indices, gl.STATIC_DRAW);
  const texturas = crearTexturas(gl);

  const huesos = new Float32Array(16 * 4);

  /** `reloj`: segundos animados; `entrada`: segundos desde que apareció (el auto llega por la izquierda). */
  function dibujar(reloj: number, entrada: number): Anclas | null {
    const gpu = gl!;
    const ancho = lienzo.clientWidth;
    const altoCss = lienzo.clientHeight;
    if (!ancho || !altoCss) return null;
    const densidad = Math.min(window.devicePixelRatio || 1, 1.75);
    if (lienzo.width !== Math.round(ancho * densidad) || lienzo.height !== Math.round(altoCss * densidad)) {
      lienzo.width = Math.round(ancho * densidad);
      lienzo.height = Math.round(altoCss * densidad);
    }

    // Rig: el chasis bota y cabecea sobre la suspensión; cada eje gira; la raíz avanza y se orienta.
    const bote = 0.012 * Math.sin(reloj * 5.7);
    const chasis = multiplicar(trasladar(0, bote, 0), girarEnEje(0, 0.9, 0.004 * Math.sin(reloj * 2.9)));
    const huesosDeAhora: Record<number, Matriz> = {
      [HUESO.raiz]: identidad(),
      [HUESO.chasis]: chasis,
      [HUESO.ejeTrasero]: girarEnEje(EJES.trasero, EJES.altura, -reloj * 9),
      [HUESO.ejeDelantero]: girarEnEje(EJES.delantero, EJES.altura, -reloj * 9),
    };
    Object.entries(huesosDeAhora).forEach(([i, matriz]) => huesos.set(matriz, Number(i) * 16));
    const llegada = 1 - Math.min(entrada / 1.6, 1);
    const modelo = multiplicar(trasladar(-10 * llegada ** 3 + 0.14 * Math.sin(reloj * 0.45), 0, 0), girarY(-0.24 - 0.09 * Math.sin(reloj * 0.3)));

    gpu.viewport(0, 0, lienzo.width, lienzo.height);
    gpu.clearColor(0, 0, 0, 0);
    gpu.clear(gpu.COLOR_BUFFER_BIT | gpu.DEPTH_BUFFER_BIT | gpu.STENCIL_BUFFER_BIT);
    gpu.bindVertexArray(arreglo);
    const pintar = (parte: typeof pintado, matriz: Matriz) => {
      gpu.useProgram(parte.programa);
      gpu.uniformMatrix4fv(parte.huesos, false, huesos);
      gpu.uniformMatrix4fv(parte.modelo, false, matriz);
      gpu.uniformMatrix4fv(parte.vista, false, PROYECCION);
      gpu.drawElements(gpu.TRIANGLES, malla.indices.length, gpu.UNSIGNED_INT, 0);
    };

    // Sombra proyectada de la luna. La plantilla evita que los triángulos encimados la oscurezcan dos veces.
    gpu.disable(gpu.DEPTH_TEST);
    gpu.enable(gpu.BLEND);
    gpu.blendFunc(gpu.ONE, gpu.ONE_MINUS_SRC_ALPHA);
    gpu.enable(gpu.STENCIL_TEST);
    gpu.stencilFunc(gpu.EQUAL, 0, 0xff);
    gpu.stencilOp(gpu.KEEP, gpu.KEEP, gpu.INCR);
    pintar(sombra, multiplicar(aplastarEnSuelo(LUNA), modelo));

    gpu.disable(gpu.STENCIL_TEST);
    gpu.disable(gpu.BLEND);
    gpu.enable(gpu.DEPTH_TEST);
    gpu.useProgram(pintado.programa);
    gpu.uniform3fv(pintado.uniforme('uCamara'), CAMARA);
    gpu.uniform3fv(pintado.uniforme('uLuna'), LUNA);
    gpu.uniform1f(pintado.uniforme('uTiempo'), reloj);
    pintar(pintado, modelo);

    const mundoAPantalla = multiplicar(PROYECCION, modelo);
    const enPantalla = (p: Vector): [number, number] => {
      const [x, y, , w] = transformar(mundoAPantalla, p);
      return [((x / w) * 0.5 + 0.5) * ancho, (0.5 - (y / w) * 0.5) * altoCss];
    };
    return {
      faro: enPantalla([3.38, 1.04 + bote, 0.95]),
      calavera: enPantalla([-3.48, 1.22 + bote, 0.95]),
      suelo: enPantalla([0, 0, 0.9]),
      unidad: ancho / 8.96,
    };
  }

  function destruir() {
    const gpu = gl!;
    gpu.deleteProgram(pintado.programa);
    gpu.deleteProgram(sombra.programa);
    gpu.deleteVertexArray(arreglo);
    gpu.deleteBuffer(vertices);
    gpu.deleteBuffer(indices);
    gpu.deleteTexture(texturas);
  }

  return { dibujar, destruir };
}
