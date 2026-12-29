import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { inicialesDe } from '../data/usuariosData';
import type { AppUser, RouteId, UserRole } from '../types';
import { CuentasClientePanel } from './CuentasClientePanel';
import { EncabezadoModal, ModalBase, PanelPestana, Pestanas, PieDeModal, useSalidaConCambios } from './modalShared';
import { useVistasDeRol } from './rolesContext';
import { UsuarioDatosPanel, type DatosUsuario, type ErroresDatos } from './UsuarioDatosPanel';
import { UsuarioVistasPanel } from './UsuarioVistasPanel';

export type UsuarioPatch = Pick<AppUser, 'nombre' | 'correo' | 'rol' | 'vistas' | 'cuentas'>;

type Pestana = 'datos' | 'vistas' | 'cuentas';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mismoConjunto = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));

export function UsuarioEditModal({
  usuario,
  onClose,
  onSave,
  onNotify,
}: {
  usuario: AppUser;
  onClose: () => void;
  onSave: (patch: UsuarioPatch, activo: boolean) => void;
  onNotify: (message: string) => void;
}) {
  const vistasDeRol = useVistasDeRol();
  const vistasIniciales = () => {
    const permitidas = vistasDeRol(usuario.rol);
    return (usuario.vistas ?? permitidas).filter((vista) => permitidas.includes(vista));
  };
  const [datos, setDatos] = useState<DatosUsuario>({
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    activo: usuario.activo,
  });
  const [vistas, setVistas] = useState<RouteId[]>(vistasIniciales);
  const [cuentas, setCuentas] = useState<string[]>(usuario.cuentas ?? []);
  const [password, setPassword] = useState<string | null>(null);
  const [pestana, setPestana] = useState<Pestana>('datos');
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const permitidas = vistasDeRol(datos.rol);
  const activas = vistas.filter((vista) => permitidas.includes(vista));

  const errores: ErroresDatos = {
    nombre: datos.nombre.trim() ? undefined : 'Escribe el nombre completo.',
    correo: CORREO_VALIDO.test(datos.correo.trim()) ? undefined : 'Escribe un correo como nombre@empresa.mx.',
    password: password && password.length < 8 ? 'La contraseña necesita al menos 8 caracteres.' : undefined,
  };

  const cambios = [
    (datos.nombre !== usuario.nombre ||
      datos.correo !== usuario.correo ||
      datos.rol !== usuario.rol ||
      datos.activo !== usuario.activo ||
      Boolean(password)) &&
      'datos',
    !mismoConjunto(activas, vistasIniciales()) && 'vistas',
    !mismoConjunto(cuentas, usuario.cuentas ?? []) && 'cuentas',
  ].filter(Boolean);

  const salida = useSalidaConCambios(cambios.length > 0);

  const cambiarDatos = (cambio: Partial<DatosUsuario>) => {
    // Al cambiar de rol se activan las vistas que el rol nuevo agrega; las demás se respetan.
    if (cambio.rol) {
      const antes = vistasDeRol(datos.rol);
      const nuevas = vistasDeRol(cambio.rol as UserRole).filter((vista) => !antes.includes(vista));
      setVistas((previas) => [...new Set([...previas, ...nuevas])]);
    }
    setDatos((previos) => ({ ...previos, ...cambio }));
  };

  const irA = (destino: Pestana, idCampo: string) => {
    // La pestaña tiene que estar visible antes de poder enfocar algo dentro de ella.
    flushSync(() => setPestana(destino));
    document.getElementById(idCampo)?.focus();
  };

  const guardar = (event: React.FormEvent) => {
    event.preventDefault();
    setIntentoGuardar(true);
    const campo = (['nombre', 'correo', 'password'] as const).find((item) => errores[item]);
    if (campo) return irA('datos', `usuario-${campo}`);
    if (activas.length === 0) return irA('vistas', 'tab-vistas');
    onSave(
      { nombre: datos.nombre.trim(), correo: datos.correo.trim(), rol: datos.rol, vistas: activas.length === permitidas.length ? undefined : activas, cuentas },
      datos.activo,
    );
    onNotify(password ? 'Usuario y contraseña actualizados (demo).' : 'Usuario actualizado.');
  };

  return (
    <ModalBase
      tituloId="editar-usuario-titulo"
      onEscape={() => (salida.confirmando ? salida.seguir() : salida.salir(onClose))}
      className="w-[min(40rem,calc(100vw-1rem))] h-[min(43rem,calc(100dvh-1rem))]"
    >
      <form noValidate onSubmit={guardar} className="h-full flex flex-col">
        <EncabezadoModal
          tituloId="editar-usuario-titulo"
          titulo="Editar usuario"
          resumen={`${usuario.nombre} · Alta ${usuario.alta ?? '—'} · Último acceso ${usuario.ultimoAcceso}`}
          iniciales={inicialesDe(usuario.nombre)}
          onClose={() => salida.salir(onClose)}
        />
        <Pestanas
          etiqueta="Secciones del usuario"
          activa={pestana}
          onSelect={setPestana}
          items={[
            { id: 'datos', label: 'Datos' },
            { id: 'vistas', label: 'Vistas', conteo: `${activas.length}/${permitidas.length}` },
            { id: 'cuentas', label: 'Cuentas', conteo: String(cuentas.length) },
          ]}
        />

        <div className="flex-1 min-h-0 overflow-y-auto dca-scroll px-4 sm:px-6 py-4">
          <PanelPestana id="datos" activa={pestana === 'datos'}>
            <UsuarioDatosPanel
              datos={datos}
              onChange={cambiarDatos}
              password={password}
              onPasswordChange={setPassword}
              errores={intentoGuardar ? errores : {}}
            />
          </PanelPestana>
          <PanelPestana id="vistas" activa={pestana === 'vistas'}>
            <UsuarioVistasPanel rol={datos.rol} activas={activas} onChange={setVistas} />
          </PanelPestana>
          <PanelPestana id="cuentas" activa={pestana === 'cuentas'}>
            <CuentasClientePanel marcadas={cuentas} onChange={setCuentas} />
          </PanelPestana>
        </div>

        <PieDeModal cambios={cambios as string[]} salida={salida} onCancelar={onClose} />
      </form>
    </ModalBase>
  );
}
