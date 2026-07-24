import { useState } from 'react';
import { Card } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Modal } from '../ui/Modal/Modal';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import './MatchPageLayout.css';

/**
 * Page chrome shared by Browse and Search: a title, a filter panel that
 * lives in a persistent sidebar on desktop or a "Filters" button opening
 * a bottom sheet on mobile (DESIGN.md §9.3), and a results area for
 * whatever the page passes as children (MatchResultsGrid).
 */
export function MatchPageLayout({ title, filterPanel, children }) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  return (
    <div className="container matcha-match-layout">
      <div className="matcha-match-layout__header">
        <h1>{title}</h1>
        {!isDesktop && (
          <Button variant="secondary" size="sm" onClick={() => setMobileFiltersOpen(true)}>
            Filters
          </Button>
        )}
      </div>

      <div className="matcha-match-layout__body">
        {isDesktop && (
          <aside className="matcha-match-layout__sidebar">
            <Card className="matcha-match-layout__sidebar-card">{filterPanel}</Card>
          </aside>
        )}

        <div className="matcha-match-layout__results">{children}</div>
      </div>

      {!isDesktop && (
        <Modal open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filters">
          {filterPanel}
        </Modal>
      )}
    </div>
  );
}
