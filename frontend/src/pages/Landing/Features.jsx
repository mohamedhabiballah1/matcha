import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { FEATURES } from './featuresData';

export function Features() {
  const reduced = useReducedMotion();

  return (
    <section className="matcha-landing__section">
      <div className="container">
        <h2 className="matcha-landing__section-title">
          Everything the subject asked for.
        </h2>
        <div className="matcha-landing__bento">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                className={`matcha-landing__bento-cell ${
                  feature.featured ? 'matcha-landing__bento-cell--featured' : ''
                }`}
                initial={reduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
              >
                <Icon size={22} className="matcha-landing__bento-icon" />
                <h3 className="matcha-landing__bento-title">{feature.title}</h3>
                <p className="matcha-landing__bento-body">{feature.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
