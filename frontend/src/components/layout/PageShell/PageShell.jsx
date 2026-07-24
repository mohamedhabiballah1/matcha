import { Header } from '../Header/Header';
import { Footer } from '../Footer/Footer';
import './PageShell.css';

/**
 * header / main / footer on every page (required by the subject).
 * Sticky footer: main grows to fill the viewport so the footer never
 * floats mid-screen on short pages.
 *
 * Header/Footer props are forwarded through headerProps/footerProps so
 * this stays a thin wrapper rather than duplicating their APIs.
 */
export function PageShell({ headerProps = {}, footerProps = {}, children }) {
  return (
    <div className="matcha-page-shell">
      <Header {...headerProps} />
      <main className="matcha-page-shell__main">{children}</main>
      <Footer {...footerProps} />
    </div>
  );
}
