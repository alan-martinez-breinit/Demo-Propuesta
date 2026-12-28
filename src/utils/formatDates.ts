const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** Cambia cada fecha AAAA-MM-DD del texto a «01 Dic 2026»; la hora y lo demás quedan igual. */
export function formatDates(text: string): string {
  return text.replace(
    /(\d{4})-(\d{2})-(\d{2})/g,
    (_, year: string, month: string, day: string) => `${day} ${MONTHS[Number(month) - 1]} ${year}`,
  );
}
