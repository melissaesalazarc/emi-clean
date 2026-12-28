/** Entrada común de los bloques: suben y aparecen una vez, escalonados con `n`. */
export const entra = (n = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay: n * 0.08 },
});
