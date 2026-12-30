/* Programas de la tarjeta gráfica (GLSL). La primera línea de cada uno tiene que ser `#version`. */

/** Mueve cada vértice con sus huesos (hasta dos, con su peso). Lo usan la pintura y la sombra. */
export const VERTICES = `#version 300 es
layout(location = 0) in vec3 aPosicion;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aTextura;
layout(location = 3) in vec4 aRig;
uniform mat4 uHuesos[4];
uniform mat4 uModelo;
uniform mat4 uVista;
out vec3 vEnModelo;
out vec3 vEnMundo;
out vec3 vNormal;
out vec3 vTextura;
flat out int vMaterial;
void main() {
  mat4 hueso = uHuesos[int(aRig.x)] * (1.0 - aRig.z) + uHuesos[int(aRig.y)] * aRig.z;
  vec4 mundo = uModelo * hueso * vec4(aPosicion, 1.0);
  vEnModelo = aPosicion;
  vEnMundo = mundo.xyz;
  vNormal = mat3(uModelo) * mat3(hueso) * aNormal;
  vTextura = aTextura;
  vMaterial = int(aRig.w);
  gl_Position = uVista * mundo;
}`;

export const SOMBRA = `#version 300 es
precision mediump float;
out vec4 salida;
void main() {
  salida = vec4(0.0, 0.0, 0.0, 0.5);
}`;

/**
 * Pintado PBR (Cook-Torrance con GGX): color base, metalicidad y rugosidad por material, mapas de normal y
 * rugosidad, barniz sobre la pintura y un entorno calculado (cielo, montaje de luces y la luna).
 */
export const PINTADO = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vEnModelo;
in vec3 vEnMundo;
in vec3 vNormal;
in vec3 vTextura;
flat in int vMaterial;
uniform sampler2DArray uMapas;
uniform vec3 uCamara;
uniform vec3 uLuna;
uniform float uTiempo;
out vec4 salida;
const float PI = 3.14159265;

vec3 entorno(vec3 d, float r) {
  float borde = 0.04 + r * 0.5;
  vec3 cielo = mix(vec3(0.030, 0.085, 0.230), vec3(0.002, 0.005, 0.020), smoothstep(0.0, 0.7, d.y));
  vec3 c = mix(vec3(0.006, 0.008, 0.016), cielo, smoothstep(-borde, borde, d.y));
  c += vec3(0.045, 0.150, 0.420) * exp(-d.y * d.y * 40.0 / (1.0 + r * 30.0));
  // Caja de luz superior y luces de la calle a ras de suelo.
  c += vec3(1.6, 1.8, 2.2) * (1.0 - smoothstep(0.02, borde + 0.08, abs(d.y - 0.6))) / (1.0 + r * 3.0);
  c += vec3(0.55, 0.38, 0.16) * (1.0 - smoothstep(0.0, borde + 0.02, abs(d.y + 0.07))) / (1.0 + r * 4.0);
  // Lámpara que pasa de adelante hacia atrás.
  float paso = mix(1.5, -1.5, fract(uTiempo / 1.6));
  c += vec3(2.4, 2.8, 3.4) * (1.0 - smoothstep(0.0, borde + 0.06, abs(d.x - paso + d.y * 0.35))) * smoothstep(0.0, 0.5, d.y) / (1.0 + r * 3.0);
  c += vec3(3.0, 2.7, 2.1) * pow(max(dot(d, uLuna), 0.0), mix(400.0, 6.0, r));
  return c;
}

/** Brillo y difusa de una luz direccional. */
vec3 directa(vec3 N, vec3 V, vec3 L, vec3 color, vec3 difuso, vec3 f0, float rugosidad) {
  float NoL = max(dot(N, L), 0.0);
  if (NoL <= 0.0) return vec3(0.0);
  vec3 H = normalize(L + V);
  float NoV = clamp(dot(N, V), 0.001, 1.0);
  float NoH = max(dot(N, H), 0.0);
  float a = max(rugosidad * rugosidad, 0.002);
  float d = NoH * NoH * (a * a - 1.0) + 1.0;
  float D = a * a / (PI * d * d);
  float k = a * 0.5;
  float G = 0.25 / ((NoV * (1.0 - k) + k) * (NoL * (1.0 - k) + k));
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - max(dot(V, H), 0.0), 5.0);
  return (difuso * (1.0 - F) / PI + min(D * G, 40.0) * F) * color * NoL;
}

/** Aproximación de Karis para cuánto refleja el entorno según la rugosidad y el ángulo. */
vec2 reflejo(float r, float NoV) {
  vec4 v = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(v.x * v.x, exp2(-9.28 * NoV)) * v.x + v.y;
  return vec2(-1.04, 1.04) * a + v.zw;
}

void main() {
  float capa = vMaterial == 1 ? 1.0 : (vMaterial >= 2 ? 2.0 : 0.0);
  vec4 mapa = texture(uMapas, vec3(vTextura.xy, capa));
  float x = vEnModelo.x, y = vEnModelo.y, s = vTextura.z;
  float fino = max(fwidth(x), 0.008);

  vec3 base = vec3(0.012);
  vec3 emision = vec3(0.0);
  float metal = 0.0, rugosidad = mapa.a, barniz = 0.0, relieve = 1.0;

  float z = vEnModelo.z;
  float az = abs(z);

  if (vMaterial == 2) {
    base = vec3(0.46, 0.48, 0.53);
    metal = 1.0;
  } else if (vMaterial == 3) {
    base = vec3(0.10, 0.10, 0.11);
    metal = 1.0;
    rugosidad += 0.2;
  } else if (vMaterial == 4) {
    // Pinza de freno roja.
    base = vec3(0.45, 0.008, 0.008);
    metal = 0.25;
    rugosidad = 0.3;
    barniz = 1.0;
    relieve = 0.0;
  } else if (vMaterial == 0) {
    // Pintura metálica con barniz; franjas, cristal, plástico, faros y cromo salen de la posición.
    base = vec3(0.016, 0.085, 0.42);
    metal = 0.7;
    barniz = 1.0;
    relieve = 0.45;
    bool ventanas = s > 6.15 && s < 7.8 && x > -1.42 && x < 1.08 && !(x > -0.76 && x < -0.62);
    bool parabrisas = s > 8.1 && ((x > 0.6 && x < 1.26) || (x > -2.28 && x < -1.2));
    // Dos franjas de competencia a lo largo, y una delgada en cada estribo.
    bool franja = (s > 7.9 && az > 0.19 && az < 0.52) || (x > 3.4 && y > 0.95 && az > 0.19 && az < 0.52);
    bool franjaBaja = s > 2.42 && s < 2.66 && x > -1.32 && x < 1.52;
    if (franja || franjaBaja) {
      base = vec3(0.78);
      metal = 0.05;
      rugosidad = 0.32;
    }
    // Plásticos negros: estribos y arcos, parrilla, difusor, tomas de aire del cofre y de los costados.
    bool arco = min(length(vec2(x + 2.02, y - 0.52)), length(vec2(x - 2.22, y - 0.52))) < 0.7;
    bool parrilla = x > 3.27 && y < 0.95 && !franjaBaja;
    bool difusor = x < -3.28 && y < 0.78;
    bool tomaCofre = s > 8.6 && x > 1.72 && x < 2.68 && az < 0.16;
    // Tres rejillas inclinadas detrás de la rueda delantera.
    float sesgo = x + (y - 0.95) * 0.4;
    bool branquia = s < 6.0 && y > 0.82 && y < 1.1 && sesgo > 1.34 && sesgo < 1.58 && fract((sesgo - 1.34) * 12.5) < 0.45;
    bool negro = (s < 2.3 || arco || parrilla || difusor || tomaCofre || branquia) && !franjaBaja;
    if (ventanas || parabrisas) {
      base = vec3(0.004, 0.010, 0.024);
      metal = 0.0;
      rugosidad = 0.03;
      relieve = 0.0;
    } else if (negro) {
      base = vec3(0.010);
      metal = 0.0;
      rugosidad = 0.5;
      barniz = 0.0;
      // Malla de la parrilla y rejillas del cofre.
      if (parrilla) base *= 0.4 + 2.6 * step(0.7, fract(y * 16.0));
      if (tomaCofre) base *= 0.4 + 2.6 * step(0.65, fract(x * 8.0));
    }
    float junta = min(abs(x - 1.12), abs(x + 0.8));
    if (junta < fino && s > 2.8 && s < 6.0) {
      base *= 0.08;
      barniz = 0.15;
    }
    bool manija = y > 1.2 && y < 1.26 && x > -0.66 && x < -0.38 && s > 3.5 && s < 6.6;
    if (manija) {
      base = vec3(0.6);
      metal = 1.0;
      rugosidad = 0.16;
      relieve = 0.0;
    }
    // Marco de las ventanas, en negro brillante.
    if (abs(s - 6.05) < 0.08 && x > -1.45 && x < 1.1) {
      base = vec3(0.012);
      metal = 0.0;
      rugosidad = 0.12;
      relieve = 0.0;
    }
    // Faro afilado y calavera: óvalos con la orilla suave, a los lados.
    float faro = 1.0 - smoothstep(0.7, 1.05, length(vec2((x - 3.31) / 0.21, (y - 1.05 - (3.31 - x) * 0.25) / 0.05)));
    float calavera = 1.0 - smoothstep(0.7, 1.05, length(vec2((x + 3.4) / 0.17, (y - 1.22) / 0.1)));
    if (faro > 0.0 && az > 0.45) {
      base = mix(base, vec3(0.7), faro);
      rugosidad = 0.08;
      emision = vec3(1.9, 1.75, 1.4) * faro;
    }
    if (calavera > 0.0 && az > 0.35) {
      base = mix(base, vec3(0.16, 0.002, 0.006), calavera);
      emision = vec3(1.5, 0.04, 0.09) * calavera;
    }
  }

  vec3 vista = normalize(uCamara - vEnMundo);
  vec3 lisa = normalize(vNormal);
  if (dot(lisa, vista) < -0.25) lisa = -lisa;

  // Normal con relieve: el marco tangente sale de las derivadas en pantalla.
  vec3 dp1 = dFdx(vEnMundo), dp2 = dFdy(vEnMundo);
  vec2 du1 = dFdx(vTextura.xy), du2 = dFdy(vTextura.xy);
  vec3 p2 = cross(dp2, lisa), p1 = cross(lisa, dp1);
  vec3 T = p2 * du1.x + p1 * du2.x;
  vec3 B = p2 * du1.y + p1 * du2.y;
  float inverso = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  vec3 detalle = mapa.xyz * 2.0 - 1.0;
  vec3 N = normalize(mat3(T * inverso, B * inverso, lisa) * vec3(detalle.xy * relieve, detalle.z));

  float NoV = clamp(dot(N, vista), 0.001, 1.0);
  vec3 f0 = mix(vec3(0.04), base, metal);
  vec3 difuso = base * (1.0 - metal);
  vec3 relleno = normalize(vec3(-0.8, 0.25, 0.55));

  vec3 color = directa(N, vista, uLuna, vec3(3.2, 2.9, 2.35), difuso, f0, rugosidad);
  color += directa(N, vista, relleno, vec3(0.35, 0.9, 1.7), difuso, f0, rugosidad);
  color += difuso * mix(vec3(0.012, 0.016, 0.030), vec3(0.10, 0.17, 0.34), N.y * 0.5 + 0.5);
  vec2 ab = reflejo(rugosidad, NoV);
  color += entorno(reflect(-vista, N), rugosidad) * (f0 * ab.x + ab.y);

  if (barniz > 0.0) {
    float NoVb = clamp(dot(lisa, vista), 0.001, 1.0);
    float F = (0.04 + 0.96 * pow(1.0 - NoVb, 5.0)) * barniz;
    color = color * (1.0 - F) + entorno(reflect(-vista, lisa), 0.05) * F;
    color += directa(lisa, vista, uLuna, vec3(3.2, 2.9, 2.35), vec3(0.0), vec3(0.04), 0.09) * barniz;
  }

  color += emision;
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  salida = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;
