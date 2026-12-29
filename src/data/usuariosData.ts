export const CUENTAS_CLIENTE: readonly string[] = [
  'Autosur',
  'Bours',
  'Cajeme',
  'Campechana',
  'Carmen Motors',
  'Charur',
  'CHESA',
  'Chev del Rio',
  'Difrenosa',
  'Grupo CAR',
  'Grupo Rio',
  'GRUPO Tersa',
  'HONDA TEC',
  'PEREGRINA',
  'Plasencia',
  'Vanguardia',
];

export function inicialesDe(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('');
}
