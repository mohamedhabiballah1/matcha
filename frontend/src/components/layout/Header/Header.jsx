import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '../../brand/Logo';
import { ThemeToggle } from '../../ui/ThemeToggle/ThemeToggle';
import { Avatar } from '../../ui/Avatar/Avatar';
import { Badge } from '../../ui/Badge/Badge';
import { Button } from '../../ui/Button/Button';
import { BellIcon } from '../../icons/BellIcon';
import { ChatIcon } from '../../icons/ChatIcon';
import { MenuIcon } from '../../icons/MenuIcon';
import { CloseIcon } from '../../icons/CloseIcon';
import { ChevronDownIcon } from '../../icons/ChevronDownIcon';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { useOnClickOutside } from '../../../hooks/useOnClickOutside';
import './Header.css';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Sticky header, responsive from the start (DESIGN.md §9.3):
 * - >=768px: full horizontal nav (including Chat/Notifications with
 *   unread badges), avatar menu, no hamburger.
 * - <768px: logo left, chat/notification quick-icons + ThemeToggle
 *   right, everything else (nav + avatar menu items) behind a
 *   hamburger that opens a full-screen animated panel with a focus
 *   trap, Esc-to-close, and body scroll lock.
 *
 * @param {{key: string, label: string, to: string}[]} navItems
 * @param {number} unreadMessages
 * @param {number} unreadNotifications
 * @param {{name: string, avatarSrc?: string} | null} user
 * @param {{label: string, to?: string, onClick?: () => void}[]} userMenuItems
 *   - either `to` (rendered as a Link) or `onClick` (rendered as a button,
 *   e.g. "Log out").
 */
export function Header({
  navItems = [],
  unreadMessages = 0,
  unreadNotifications = 0,
  user = null,
  userMenuItems = [],
}) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const reduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef(null);
  const panelRef = useRef(null);
  const previouslyFocused = useRef(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useOnClickOutside(avatarRef, () => setAvatarOpen(false), avatarOpen);

  // Mobile menu: body scroll lock + focus trap + Esc, mirroring Modal.
  useEffect(() => {
    if (!menuOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    previouslyFocused.current = document.activeElement;

    requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector(FOCUSABLE);
      first?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(panelRef.current.querySelectorAll(FOCUSABLE));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused.current?.focus?.();
    };
  }, [menuOpen, closeMenu]);

  // Close the mobile panel automatically if the viewport grows past the
  // breakpoint while it's open (e.g. rotating a tablet).
  useEffect(() => {
    if (isDesktop) setMenuOpen(false);
  }, [isDesktop]);

  const closeAll = () => {
    setMenuOpen(false);
    setAvatarOpen(false);
  };

  const chatButton = (
    <Link
      to="/chat"
      className="matcha-header__icon-btn"
      onClick={closeAll}
      aria-label="Messages"
    >
      <ChatIcon size={20} />
      {unreadMessages > 0 && (
        <span className="matcha-header__icon-badge">
          <Badge count={unreadMessages} label="unread messages" />
        </span>
      )}
    </Link>
  );

  const notificationsButton = (
    <Link
      to="/notifications"
      className="matcha-header__icon-btn"
      onClick={closeAll}
      aria-label="Notifications"
    >
      <BellIcon size={20} />
      {unreadNotifications > 0 && (
        <span className="matcha-header__icon-badge">
          <Badge count={unreadNotifications} label="unread notifications" />
        </span>
      )}
    </Link>
  );

  return (
    <header className="matcha-header">
      <div className="matcha-header__bar container">
        <Link to="/" className="matcha-header__logo" onClick={closeAll}>
          <Logo variant="full" size={26} />
        </Link>

        {isDesktop ? (
          <>
            <nav className="matcha-header__nav" aria-label="Primary">
              {navItems.map((item) => (
                <NavLink
                  key={item.key}
                  to={item.to}
                  className={({ isActive }) =>
                    `matcha-header__link ${isActive ? 'matcha-header__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <span className="matcha-header__link-wrap">
                {chatButton}
              </span>
              <span className="matcha-header__link-wrap">
                {notificationsButton}
              </span>
            </nav>

            <div className="matcha-header__actions">
              <ThemeToggle />
              {user ? (
                <div className="matcha-header__avatar" ref={avatarRef}>
                  <button
                    type="button"
                    className="matcha-header__avatar-btn"
                    onClick={() => setAvatarOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={avatarOpen}
                  >
                    <Avatar name={user.name} src={user.avatarSrc} size="sm" />
                    <ChevronDownIcon size={14} />
                  </button>
                  <AnimatePresence>
                    {avatarOpen && (
                      <motion.div
                        className="matcha-header__dropdown"
                        role="menu"
                        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
                        transition={{ duration: reduced ? 0.1 : 0.16, ease: [0.22, 0.61, 0.36, 1] }}
                      >
                        {userMenuItems.map((item) =>
                          item.to ? (
                            <Link
                              key={item.label}
                              to={item.to}
                              role="menuitem"
                              className="matcha-header__dropdown-item"
                              onClick={() => setAvatarOpen(false)}
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <button
                              key={item.label}
                              type="button"
                              role="menuitem"
                              className="matcha-header__dropdown-item"
                              onClick={() => {
                                item.onClick();
                                setAvatarOpen(false);
                              }}
                            >
                              {item.label}
                            </button>
                          )
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="matcha-header__auth-actions">
                  <Button variant="ghost" size="sm" to="/login">Log in</Button>
                  <Button variant="primary" size="sm" to="/register">Sign up</Button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="matcha-header__actions">
            {chatButton}
            {notificationsButton}
            <ThemeToggle />
            <button
              type="button"
              className="matcha-header__icon-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            >
              <MenuIcon size={22} />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {!isDesktop && menuOpen && (
          <>
            <motion.div
              className="matcha-header__backdrop"
              onClick={closeMenu}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.1 : 0.22 }}
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="matcha-header__panel"
              initial={reduced ? { opacity: 0 } : { x: '100%' }}
              animate={reduced ? { opacity: 1 } : { x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: '100%' }}
              transition={
                reduced
                  ? { duration: 0.1 }
                  : { type: 'spring', stiffness: 340, damping: 34 }
              }
            >
              <div className="matcha-header__panel-top">
                {user && (
                  <div className="matcha-header__panel-user">
                    <Avatar name={user.name} src={user.avatarSrc} size="md" />
                    <span className="matcha-header__panel-username">{user.name}</span>
                  </div>
                )}
                <button
                  type="button"
                  className="matcha-header__icon-btn"
                  onClick={closeMenu}
                  aria-label="Close menu"
                >
                  <CloseIcon size={22} />
                </button>
              </div>

              <nav className="matcha-header__panel-nav" aria-label="Primary">
                {navItems.map((item) => (
                  <NavLink
                    key={item.key}
                    to={item.to}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `matcha-header__panel-link ${
                        isActive ? 'matcha-header__panel-link--active' : ''
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              {user ? (
                <div className="matcha-header__panel-user-menu">
                  {userMenuItems.map((item) =>
                    item.to ? (
                      <Link
                        key={item.label}
                        to={item.to}
                        className="matcha-header__panel-link"
                        onClick={closeMenu}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        key={item.label}
                        type="button"
                        className="matcha-header__panel-link"
                        onClick={() => {
                          item.onClick();
                          closeMenu();
                        }}
                      >
                        {item.label}
                      </button>
                    )
                  )}
                </div>
              ) : (
                <div className="matcha-header__panel-auth">
                  <Button variant="secondary" fullWidth to="/login" onClick={closeMenu}>Log in</Button>
                  <Button variant="primary" fullWidth to="/register" onClick={closeMenu}>Sign up</Button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
