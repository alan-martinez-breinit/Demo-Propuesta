// Clases compartidas por «Editar usuario». Bordes y textos cumplen contraste WCAG (3:1 en controles, 4.5:1 en texto).
export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring dark:focus-visible:outline-dark-primary';

export const LABEL_CLASS = 'text-[13px] font-semibold text-light-title dark:text-dark-title';

export const HELP_CLASS = 'text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant';

export const INPUT_CLASS = `w-full min-h-11 px-3 rounded-input bg-light-surface dark:bg-dark-surface border border-slate-500 text-sm text-light-title dark:text-dark-title aria-invalid:border-2 aria-invalid:border-error ${FOCUS_RING}`;

export const CHECKBOX_CLASS = `w-5 h-5 shrink-0 cursor-pointer accent-light-primary dark:accent-dark-primary ${FOCUS_RING}`;

export const CHECK_ROW_CLASS =
  'flex items-center gap-3 min-h-11 px-2 rounded-btn text-sm text-light-title dark:text-dark-title cursor-pointer hover:bg-light-surface-container dark:hover:bg-dark-surface-container';

export const SECONDARY_BUTTON_CLASS = `inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-btn border border-slate-500 text-sm font-semibold text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`;

export const PRIMARY_BUTTON_CLASS = `inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-btn bg-navy text-white text-sm font-semibold hover:bg-navy-bright disabled:opacity-50 disabled:cursor-not-allowed ${FOCUS_RING}`;

export const TEXT_BUTTON_CLASS = `inline-flex items-center gap-1.5 min-h-11 px-2 rounded-btn text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline underline-offset-2 ${FOCUS_RING}`;
