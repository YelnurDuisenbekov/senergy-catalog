import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '../../utils/animationVariants';

function StaggerGrid({ children, className, gridKey, trigger = 'view' }) {
  const viewProps = {
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.06 },
  };

  const mountProps = {
    initial: 'hidden',
    animate: 'visible',
  };

  const animationProps = trigger === 'mount' ? mountProps : viewProps;

  return (
    <motion.div
      key={gridKey}
      className={className}
      variants={staggerContainer}
      {...animationProps}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className }) {
  return (
    <motion.div className={className} variants={fadeUp}>
      {children}
    </motion.div>
  );
}

export { StaggerGrid, StaggerItem };
