import { createContext, useContext } from 'react';
import { CUENTAS_CLIENTE } from '../data/usuariosData';

/** Nombres de los clientes que hoy existen en «Cuentas». */
export const NombresClientesContext = createContext<readonly string[]>(CUENTAS_CLIENTE);

export const useNombresClientes = () => useContext(NombresClientesContext);
