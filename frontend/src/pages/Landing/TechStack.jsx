import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TECH_STACK } from './techStackData';

export function TechStack() {
  const reduced = useReducedMotion();

  return (
    <section className="matcha-landing__section matcha-landing__tech">
      <div className="container">
        <h2 className="matcha-landing__section-title">Built the hard way.</h2>
        <p className="matcha-landing__tech-intro">
          The subject bans ORMs, account-manager libraries, and validator
          packages. Everything below is what's left once those are off the
          table.
        </p>
        <div className="matcha-landing__tech-grid">
          {TECH_STACK.map((tech, i) => (
            <motion.div
              key={tech.slug}
              className="matcha-landing__tech-tile"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: (i % 5) * 0.05 }}
            >
              <img
                src={`https://cdn.simpleicons.org/${tech.slug}`}
                alt=""
                width={28}
                height={28}
                loading="lazy"
                className="matcha-landing__tech-logo"
              />
              <span className="matcha-landing__tech-name">{tech.name}</span>
              <span className="matcha-landing__tech-note">{tech.note}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
