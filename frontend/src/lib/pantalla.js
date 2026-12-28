// Celular de pie o tableta angosta. Un celular acostado usa el acomodo de dos columnas.
// Debe coincidir con el corte principal de "Responsivo" en index.css
export const MOVIL = '(max-width: 560px), (max-width: 820px) and (min-height: 501px)';
export const esMovil = () => window.matchMedia(MOVIL).matches;
export const esAcostado = () => window.matchMedia('(min-width: 561px) and (max-width: 1100px) and (max-height: 500px)').matches;
