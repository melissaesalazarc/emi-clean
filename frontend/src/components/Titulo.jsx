import { motion } from 'framer-motion';

/** Título que sube palabra por palabra al entrar en pantalla. */
export default function Titulo({ children, className = '' }) {
  return (
    <motion.h2 className={`titulo-sube ${className}`} aria-label={children} initial="abajo" whileInView="arriba" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.06 }}>
      {children.split(' ').map((p, n) => (
        <span key={n} aria-hidden="true">
          <motion.span variants={{ abajo: { y: '110%' }, arriba: { y: 0 } }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>{p}</motion.span>{' '}
        </span>
      ))}
    </motion.h2>
  );
}
