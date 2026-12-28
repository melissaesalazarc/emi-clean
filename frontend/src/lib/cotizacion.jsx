/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'baemi-cotizacion';

const leer = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
};

export function CotizacionProvider({ children }) {
  const [items, setItems] = useState(leer);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* sin almacenamiento la lista vive sólo en memoria */
    }
  }, [items]);

  const value = useMemo(() => ({
    items,
    abierto,
    setAbierto,
    tiene: (id) => items.some((i) => i.id === id),
    alternar: (p) =>
      setItems((xs) =>
        xs.some((i) => i.id === p.id)
          ? xs.filter((i) => i.id !== p.id)
          : [...xs, { id: p.id, nombre: p.nombre, cantidad: 1 }]
      ),
    cantidad: (id, n) =>
      setItems((xs) => xs.map((i) => (i.id === id ? { ...i, cantidad: Math.max(1, n) } : i))),
    vaciar: () => setItems([]),
  }), [items, abierto]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCotizacion = () => useContext(Ctx);
