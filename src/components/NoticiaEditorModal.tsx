import React, { useState } from 'react';
import { Check, CircleAlert, Megaphone, Search, X } from 'lucide-react';
import { diaLargo, HOY, sumarDias } from '../data/bitacoraData';
import { destinatariosDe, diasDesde, TEXTO_MAXIMO, TIPO_AYUDA, TIPOS, TITULO_MAXIMO } from '../data/noticiasData';
import { USER_ROLES } from '../data/rolesData';
import type { AppUser, NewsItem, NewsKind, UserRole } from '../types';
import { DateField } from './DateField';
import { EncabezadoModal, FilaInterruptor, ModalBase, PieDeModal, useSalidaConCambios } from './modalShared';
import { ESTILO_TIPO } from './noticiaEstilos';
import { CHECK_ROW_CLASS, CHECKBOX_CLASS, FOCUS_RING, HELP_CLASS, INPUT_CLASS, LABEL_CLASS } from './usuarioEditStyles';

type Campos = Omit<NewsItem, 'id'>;
type Errores = Partial<Record<'titulo' | 'texto' | 'fechas' | 'audiencia', string>>;

const NUEVA: Campos = { titulo: '', texto: '', tipo: 'info', desde: HOY, hasta: HOY, activa: true, roles: [], usuarios: [] };

const ATAJOS = [
  { nombre: 'Solo hoy', hasta: HOY },
  { nombre: 'Una semana', hasta: sumarDias(HOY, 6) },
  { nombre: 'Hasta fin de año', hasta: `${HOY.slice(0, 4)}-12-31` },
];

const CHIP = `inline-flex items-center gap-1.5 min-h-9 px-3 rounded-pill border text-xs font-semibold cursor-pointer ${FOCUS_RING}`;
const chip = (elegido: boolean) =>
  `${CHIP} ${elegido ? 'bg-navy border-navy text-white' : 'border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary'}`;

const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

function Fallo({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
      <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {texto}
    </p>
  );
}

/** Cómo lo verá quien entre: la ventana del boletín y la barra que se queda arriba. */
function VistaPrevia({ campos }: { campos: Campos }) {
  const { Icono, ficha, solido } = ESTILO_TIPO[campos.tipo];
  const titulo = campos.titulo.trim() || 'Título de la noticia';
  const texto = campos.texto.trim() || 'Aquí va el texto del aviso.';
  const vigencia = campos.desde === campos.hasta ? diaLargo(campos.desde) : `Del ${diaLargo(campos.desde)} al ${diaLargo(campos.hasta)}`;
  return (
    <aside aria-label="Vista previa" className="flex flex-col gap-2 lg:sticky lg:top-0 self-start w-full">
      <p className={LABEL_CLASS}>Así la verán al entrar</p>
      <div className="rounded-card overflow-hidden border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-lg">
        <span aria-hidden="true" className={`block h-1.5 ${solido}`} />
        <div className="p-4 flex flex-col gap-2.5">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-light-primary dark:text-dark-primary">
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            Boletín diario · ETL BITAM
          </p>
          <span className={`self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-xs font-semibold ${ficha}`}>
            <Icono className="w-3.5 h-3.5" aria-hidden="true" />
            {TIPOS[campos.tipo]}
          </span>
          <p className={`font-title text-lg leading-snug font-bold break-words ${campos.titulo.trim() ? 'text-light-title dark:text-dark-title' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>{titulo}</p>
          <p className={`text-[13px] leading-relaxed whitespace-pre-line break-words max-h-40 overflow-y-auto ${campos.texto.trim() ? 'text-light-on-surface dark:text-dark-on-surface' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`} tabIndex={0}>
            {texto}
          </p>
          <p className={HELP_CLASS}>Vigencia: {vigencia}</p>
          <span aria-hidden="true" className="self-end inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-navy text-white text-xs font-semibold">
            <Check className="w-3.5 h-3.5" />
            Entendido
          </span>
        </div>
      </div>
      <p className={HELP_CLASS}>Y mientras siga vigente, arriba de cada pantalla:</p>
      <div className={`flex items-center gap-2 px-3 py-2 rounded-input text-xs ${ficha}`}>
        <Icono className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0 truncate">
          <strong>{titulo}.</strong> {texto}
        </span>
        <X className="w-4 h-4 shrink-0" aria-hidden="true" />
      </div>
    </aside>
  );
}

export function NoticiaEditorModal({
  noticia,
  usuarios,
  onClose,
  onSave,
}: {
  /** null = una nueva. */
  noticia: NewsItem | null;
  usuarios: AppUser[];
  onClose: () => void;
  onSave: (campos: Campos) => void;
}) {
  const [original] = useState<Campos>(() => noticia ?? NUEVA);
  const [campos, setCampos] = useState<Campos>(original);
  const [paraAlgunos, setParaAlgunos] = useState(original.roles.length + original.usuarios.length > 0);
  const [busqueda, setBusqueda] = useState('');
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = (parche: Partial<Campos>) => {
    setCampos((previo) => ({ ...previo, ...parche }));
    setErrores({});
  };

  // Con «Todos» no se guarda ningún rol ni persona elegida.
  const final: Campos = { ...campos, roles: paraAlgunos ? campos.roles : [], usuarios: paraAlgunos ? campos.usuarios : [] };
  const igual = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v));
  const cambios = [
    (final.titulo !== original.titulo || final.texto !== original.texto) && 'texto',
    final.tipo !== original.tipo && 'tipo',
    (final.desde !== original.desde || final.hasta !== original.hasta) && 'fechas',
    (!igual(final.roles, original.roles) || !igual(final.usuarios, original.usuarios) || paraAlgunos !== original.roles.length + original.usuarios.length > 0) && 'destinatarios',
    final.activa !== original.activa && 'encendido',
  ].filter((c): c is string => Boolean(c));
  const salida = useSalidaConCambios(cambios.length > 0);
  const cerrar = () => salida.salir(onClose);

  const alcance = paraAlgunos && final.roles.length + final.usuarios.length === 0 ? 0 : destinatariosDe(final, usuarios).length;
  const dias = campos.desde && campos.hasta ? diasDesde(campos.desde, campos.hasta) + 1 : 0;
  const texto = busqueda.trim().toLowerCase();
  const elegibles = usuarios.filter((u) => (u.activo || campos.usuarios.includes(u.id)) && `${u.nombre} ${u.correo}`.toLowerCase().includes(texto));

  const guardar = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problemas: Errores = {};
    if (!final.titulo.trim()) problemas.titulo = 'Escribe el título de la noticia.';
    else if (/[<>]/.test(final.titulo)) problemas.titulo = 'El título no puede llevar los caracteres < o >.';
    if (!final.texto.trim()) problemas.texto = 'Escribe el texto de la noticia.';
    if (!final.desde || !final.hasta) problemas.fechas = 'Elige desde qué día y hasta qué día se muestra.';
    else if (final.hasta < final.desde) problemas.fechas = 'El último día no puede ser anterior al primero.';
    if (paraAlgunos && final.roles.length + final.usuarios.length === 0) problemas.audiencia = 'Elige al menos un rol o una persona, o márcala para todos.';
    setErrores(problemas);
    const primero = Object.keys(problemas)[0];
    if (primero) {
      event.currentTarget.querySelector<HTMLElement>(`[data-campo="${primero}"]`)?.focus();
      return;
    }
    onSave({ ...final, titulo: final.titulo.trim(), texto: final.texto.trim() });
  };

  return (
    <ModalBase tituloId="noticia-titulo" onEscape={cerrar} className="w-[min(62rem,calc(100vw-1rem))] h-[min(46rem,calc(100dvh-1rem))]">
      <form noValidate onSubmit={guardar} className="h-full flex flex-col">
        <EncabezadoModal
          tituloId="noticia-titulo"
          titulo={noticia ? 'Editar noticia' : 'Nueva noticia'}
          resumen="Sale al entrar al sistema, del primer al último día (los dos incluidos)."
          icono={<Megaphone className="w-5 h-5" />}
          onClose={cerrar}
        />
        <div className="flex-1 min-h-0 overflow-y-auto dca-scroll grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_21rem] gap-5 px-4 sm:px-6 py-3 content-start">
          <div className="flex flex-col gap-4 min-w-0">
            <fieldset className="flex flex-col gap-1.5">
              <legend className={`${LABEL_CLASS} mb-1.5`}>Tipo de aviso</legend>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(TIPOS) as NewsKind[]).map((tipo) => {
                  const { Icono, ficha } = ESTILO_TIPO[tipo];
                  const elegido = campos.tipo === tipo;
                  return (
                    <label
                      key={tipo}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-input border cursor-pointer text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring ${elegido ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}
                    >
                      <input type="radio" name="tipo" value={tipo} checked={elegido} onChange={() => cambiar({ tipo })} className="sr-only" />
                      <span aria-hidden="true" className={`inline-flex items-center justify-center w-8 h-8 rounded-pill ${ficha}`}>
                        <Icono className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-light-title dark:text-dark-title">{TIPOS[tipo]}</span>
                    </label>
                  );
                })}
              </div>
              <p className={HELP_CLASS}>{TIPO_AYUDA[campos.tipo]}</p>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="noticia-campo-titulo" className={LABEL_CLASS}>
                  Título
                </label>
                <span className={`${HELP_CLASS} tabular-nums`}>
                  {campos.titulo.length}/{TITULO_MAXIMO}
                </span>
              </div>
              <input
                id="noticia-campo-titulo"
                data-campo="titulo"
                data-foco-inicial=""
                value={campos.titulo}
                maxLength={TITULO_MAXIMO}
                placeholder="Ej.: Sistema en modo suspendido"
                aria-invalid={Boolean(errores.titulo)}
                aria-describedby={errores.titulo ? 'error-titulo' : undefined}
                onChange={(e) => cambiar({ titulo: e.target.value })}
                className={INPUT_CLASS}
              />
              <Fallo id="error-titulo" texto={errores.titulo} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="noticia-campo-texto" className={LABEL_CLASS}>
                  Texto
                </label>
                <span className={`${HELP_CLASS} tabular-nums`}>
                  {campos.texto.length}/{TEXTO_MAXIMO}
                </span>
              </div>
              <textarea
                id="noticia-campo-texto"
                data-campo="texto"
                rows={3}
                value={campos.texto}
                maxLength={TEXTO_MAXIMO}
                placeholder="Ej.: El 23 de diciembre el sistema estará en modo suspendido."
                aria-invalid={Boolean(errores.texto)}
                aria-describedby={errores.texto ? 'error-texto' : undefined}
                onChange={(e) => cambiar({ texto: e.target.value })}
                className={`${INPUT_CLASS} py-2 resize-y`}
              />
              <Fallo id="error-texto" texto={errores.texto} />
            </div>

            <fieldset className="flex flex-col gap-2" aria-describedby={errores.fechas ? 'error-fechas' : undefined}>
              <legend className={`${LABEL_CLASS} mb-1.5`}>¿Cuándo se muestra?</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['desde', 'hasta'] as const).map((campo) => (
                  <div key={campo} className="flex flex-col gap-1" data-campo={campo === 'desde' ? 'fechas' : undefined} tabIndex={-1}>
                    <span className={HELP_CLASS}>{campo === 'desde' ? 'Primer día' : 'Último día'}</span>
                    <DateField
                      label={campo === 'desde' ? 'Primer día' : 'Último día'}
                      placeholder="Elegir"
                      value={campos[campo]}
                      onChange={(valor) => cambiar({ [campo]: valor })}
                      className="min-h-11 text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {ATAJOS.map((atajo) => (
                  <button key={atajo.nombre} type="button" aria-pressed={campos.desde === HOY && campos.hasta === atajo.hasta} onClick={() => cambiar({ desde: HOY, hasta: atajo.hasta })} className={chip(campos.desde === HOY && campos.hasta === atajo.hasta)}>
                    {atajo.nombre}
                  </button>
                ))}
              </div>
              <p className={HELP_CLASS} aria-live="polite">
                {dias > 0 ? `Se mostrará ${dias} ${dias === 1 ? 'día' : 'días'}.` : ''}
              </p>
              <Fallo id="error-fechas" texto={errores.fechas} />
            </fieldset>

            <fieldset className="flex flex-col gap-2" aria-describedby={errores.audiencia ? 'error-audiencia' : undefined}>
              <legend className={`${LABEL_CLASS} mb-1.5`}>¿A quién le sale?</legend>
              <div className="flex flex-wrap gap-2">
                {[
                  { algunos: false, nombre: 'Todos los usuarios' },
                  { algunos: true, nombre: 'Elegir roles o personas' },
                ].map((opcion) => (
                  <label key={opcion.nombre} className={`${chip(paraAlgunos === opcion.algunos)} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring`}>
                    <input
                      type="radio"
                      name="audiencia"
                      data-campo={opcion.algunos ? 'audiencia' : undefined}
                      checked={paraAlgunos === opcion.algunos}
                      onChange={() => {
                        setParaAlgunos(opcion.algunos);
                        setErrores({});
                      }}
                      className="sr-only"
                    />
                    {opcion.nombre}
                  </label>
                ))}
              </div>
              {paraAlgunos && (
                <div className="flex flex-col gap-3 p-3 rounded-input border border-light-outline dark:border-dark-outline">
                  <div role="group" aria-label="Roles" className="flex flex-wrap gap-1.5">
                    {USER_ROLES.map((rol: UserRole) => (
                      <button key={rol} type="button" aria-pressed={campos.roles.includes(rol)} onClick={() => cambiar({ roles: alternar(campos.roles, rol) })} className={chip(campos.roles.includes(rol))}>
                        {campos.roles.includes(rol) && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        {rol}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
                    <input type="search" aria-label="Buscar persona" placeholder="Y además, estas personas…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className={`${INPUT_CLASS} pl-9`} />
                  </div>
                  <div className="flex flex-col max-h-44 overflow-y-auto">
                    {elegibles.map((u) => (
                      <label key={u.id} className={CHECK_ROW_CLASS}>
                        <input type="checkbox" checked={campos.usuarios.includes(u.id)} onChange={() => cambiar({ usuarios: alternar(campos.usuarios, u.id) })} className={CHECKBOX_CLASS} />
                        <span className="flex-1 min-w-0 truncate">{u.nombre}</span>
                        <span className={HELP_CLASS}>{u.rol}</span>
                      </label>
                    ))}
                    {elegibles.length === 0 && <p className={`${HELP_CLASS} px-2 py-3`}>Nadie coincide con la búsqueda.</p>}
                  </div>
                </div>
              )}
              <p className={HELP_CLASS} aria-live="polite">
                Le saldrá a <strong>{alcance}</strong> {alcance === 1 ? 'persona' : 'personas'}.
              </p>
              <Fallo id="error-audiencia" texto={errores.audiencia} />
            </fieldset>

            <FilaInterruptor
              id="noticia-activa"
              titulo="Encendida"
              detalle="Apagada no se muestra aunque esté en fechas."
              encendido={campos.activa}
              onToggle={() => cambiar({ activa: !campos.activa })}
            />
          </div>

          <VistaPrevia campos={final} />
        </div>
        <PieDeModal accion={noticia ? 'Guardar cambios' : 'Publicar noticia'} cambios={cambios} salida={salida} onCancelar={cerrar} />
      </form>
    </ModalBase>
  );
}
