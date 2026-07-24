import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function About() {
  const reduced = useReducedMotion();

  return (
    <section className="matcha-landing__section matcha-landing__about">
      <div className="container matcha-landing__about-inner">
        <motion.h2
          className="matcha-landing__section-title"
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
        >
          A school project, not a startup.
        </motion.h2>
        <motion.p
          className="matcha-landing__about-body"
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.08 }}
        >
          Matcha is the final project for the 42/1337 web curriculum: build a
          working dating platform from a bare subject sheet, with none of the
          usual shortcuts. No ORM, no account-manager library, no validator
          package. Every SQL query is hand-written and parameterized, every
          form validated by code we wrote ourselves, every password hashed
          before it touches the database. The name is a small joke about the
          rest: a plant grown for centuries, ground down and standardized
          into something you can buy anywhere. Matching people works a bit
          the same way once you write the rules down.
        </motion.p>
      </div>
    </section>
  );
}
