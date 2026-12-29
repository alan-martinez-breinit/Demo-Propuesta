import { createContext, useContext } from 'react';
import { VISTAS_POR_ROL_INICIAL } from '../data/rolesData';
import type { RouteId, UserRole } from '../types';

/** Las vistas que hoy reparte cada rol (lo que se guarda en «Roles»). */
export const VistasDeRolContext = createContext<(rol: UserRole) => RouteId[]>((rol) => VISTAS_POR_ROL_INICIAL[rol]);

export const useVistasDeRol = () => useContext(VistasDeRolContext);
