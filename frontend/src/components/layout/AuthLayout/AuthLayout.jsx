import { Link } from 'react-router-dom';
import { Logo } from '../../brand/Logo';
import { PageTransition } from '../../motion/PageTransition';
import './AuthLayout.css';

/**
 * Centred narrow card shared by every auth page (Login, Register,
 * VerifyEmail, ForgotPassword, ResetPassword). Logo links home; a
 * `footer` slot holds the "New here? Sign up" style link each page
 * needs a different version of.
 *
 * @param {string} title
 * @param {string} subtitle
 * @param {import('react').ReactNode} footer
 */
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <PageTransition>
      <div className="matcha-auth-layout container">
        <div className="matcha-auth-layout__card">
          <Link to="/" className="matcha-auth-layout__logo">
            <Logo variant="mark" size={36} />
          </Link>
          <h1 className="matcha-auth-layout__title">{title}</h1>
          {subtitle && <p className="matcha-auth-layout__subtitle">{subtitle}</p>}

          {children}

          {footer && <div className="matcha-auth-layout__footer">{footer}</div>}
        </div>
      </div>
    </PageTransition>
  );
}
