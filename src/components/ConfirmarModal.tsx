import { ModalBase } from './modalShared';
import { HELP_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

/** Confirmación de una acción que afecta a todos. El foco empieza en «Cancelar». */
export function ConfirmarModal({
  titulo,
  texto,
  accion,
  peligro = false,
  onClose,
  onConfirm,
}: {
  titulo: string;
  texto: string;
  accion: string;
  /** La acción borra algo: botón rojo. */
  peligro?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalBase tituloId="confirmar-titulo" onEscape={onClose}>
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <h2 id="confirmar-titulo" className="font-title text-lg font-bold text-light-title dark:text-dark-title">
          {titulo}
        </h2>
        <p className={`${HELP_CLASS} leading-relaxed`}>{texto}</p>
        <div className="flex justify-end gap-2 pt-1 *:flex-1 sm:*:flex-none">
          <button type="button" data-foco-inicial="" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} className={peligro ? `${PRIMARY_BUTTON_CLASS} !bg-error hover:!bg-rose-800` : PRIMARY_BUTTON_CLASS}>
            {accion}
          </button>
        </div>
      </div>
    </ModalBase>
  );
}
