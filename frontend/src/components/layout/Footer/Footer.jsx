import { Logo } from '../../brand/Logo';
import './Footer.css';

/**
 * Stacked/centred on mobile, a single horizontal row from md up
 * (DESIGN.md §9.3).
 *
 * @param {{label: string, href: string}[]} links
 */
export function Footer({ links = [] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="matcha-footer">
      <div className="matcha-footer__bar container">
        <div className="matcha-footer__brand">
          <Logo variant="mark" size={20} />
          <span className="matcha-footer__copyright">
            Matcha © {year} - 42 School Project
          </span>
        </div>

        {links.length > 0 && (
          <nav className="matcha-footer__links" aria-label="Footer">
            {links.map((link) => (
              <a key={link.href} href={link.href} className="matcha-footer__link">
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
