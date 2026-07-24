import { useNavigate } from 'react-router-dom';
import { ProfileCard } from '../ui/ProfileCard/ProfileCard';
import { Card } from '../ui/Card/Card';
import { Skeleton } from '../ui/Skeleton/Skeleton';
import { EmptyState } from '../ui/EmptyState/EmptyState';
import { Pagination } from '../ui/Pagination/Pagination';
import { Button } from '../ui/Button/Button';
import './MatchResultsGrid.css';

const SKELETON_COUNT = 6;

/**
 * The results half of Browse/Search: skeleton grid while loading, error
 * with retry, empty state with a reset action, or the real profile grid
 * + pagination. Shared because both pages hit the same underlying
 * matching engine and only differ in their filter panel.
 */
export function MatchResultsGrid({
  status,
  profiles,
  pagination,
  onPageChange,
  onRetry,
  onResetFilters,
  emptyTitle = 'No profiles match your filters',
  emptyDescription = 'Try widening your age, fame, or location range.',
}) {
  const navigate = useNavigate();

  if (status === 'loading') {
    return (
      <div className="matcha-match-grid">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <Card key={i} className="matcha-match-grid__skeleton-card">
            <Skeleton variant="rect" style={{ aspectRatio: '4 / 5', width: '100%' }} />
            <div style={{ padding: 'var(--space-3)' }}>
              <Skeleton variant="text" width="70%" style={{ marginBottom: 'var(--space-2)' }} />
              <Skeleton variant="text" width="40%" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        title="Couldn't load profiles"
        description="Something went wrong reaching the server."
        action={
          <Button size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (profiles.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={
          <Button size="sm" variant="secondary" onClick={onResetFilters}>
            Reset filters
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="matcha-match-grid">
        {profiles.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} onClick={() => navigate(`/users/${profile.id}`)} />
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="matcha-match-grid__pagination">
          <Pagination page={pagination.page} pages={pagination.pages} onChange={onPageChange} />
        </div>
      )}
    </>
  );
}
