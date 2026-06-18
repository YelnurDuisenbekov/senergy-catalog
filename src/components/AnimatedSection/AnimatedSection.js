import { motion } from 'framer-motion';

function AnimatedSection({ children, className, delay = 0, as = 'section', ...rest }) {
  const Component = motion[as] || motion.section;

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export default AnimatedSection;
