import { useState, useEffect } from 'react';
import { PageTransition } from '../../components/motion/PageTransition';
import { MatchPageLayout } from '../../components/matching/MatchPageLayout';
import { MatchResultsGrid } from '../../components/matching/MatchResultsGrid';
import { CommonMatchFilters } from '../../components/matching/CommonMatchFilters';
import { browseAPI } from '../../api/browse';
import { useMatchResults } from '../../hooks/useMatchResults';

const DEFAULT_FILTERS = {
  ageMin: 18,
  ageMax: 100,
  fameMin: 0,
  fameMax: 100,
  location: '',
  tags: [],
  sortBy: 'match_score',
};

function parseFilters(params) {
  return {
    ageMin: Number(params.get('age_min')) || DEFAULT_FILTERS.ageMin,
    ageMax: Number(params.get('age_max')) || DEFAULT_FILTERS.ageMax,
    fameMin: Number(params.get('fame_min')) || DEFAULT_FILTERS.fameMin,
    fameMax: Number(params.get('fame_max')) || DEFAULT_FILTERS.fameMax,
    location: params.get('location') || '',
    tags: params.get('tags') ? params.get('tags').split(',') : [],
    sortBy: params.get('sort_by') || DEFAULT_FILTERS.sortBy,
  };
}

function buildParams(filters, page) {
  const params = {};
  if (filters.ageMin !== DEFAULT_FILTERS.ageMin) params.age_min = filters.ageMin;
  if (filters.ageMax !== DEFAULT_FILTERS.ageMax) params.age_max = filters.ageMax;
  if (filters.fameMin !== DEFAULT_FILTERS.fameMin) params.fame_min = filters.fameMin;
  if (filters.fameMax !== DEFAULT_FILTERS.fameMax) params.fame_max = filters.fameMax;
  if (filters.location) params.location = filters.location;
  if (filters.tags.length > 0) params.tags = filters.tags.join(',');
  if (filters.sortBy !== DEFAULT_FILTERS.sortBy) params.sort_by = filters.sortBy;
  if (page > 1) params.page = page;
  return params;
}

export default function Browse() {
  const [sortOptions, setSortOptions] = useState([{ value: 'match_score', label: 'Best match' }]);

  useEffect(() => {
    browseAPI
      .getSortOptions()
      .then((data) => setSortOptions(data.options || sortOptions))
      .catch(() => {
        /* keep the default sort option if this fails */
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { filters, updateFilters, resetFilters, pagination, setPage, profiles, status, refetch } = useMatchResults({
    defaultFilters: DEFAULT_FILTERS,
    parseFilters,
    buildParams: (f, page) => ({ ...buildParams(f, page), sort_order: 'DESC', limit: 20 }),
    fetchFn: browseAPI.getSuggestions,
  });

  return (
    <PageTransition>
      <MatchPageLayout
        title="Browse"
        filterPanel={
          <CommonMatchFilters filters={filters} onChange={updateFilters} sortOptions={sortOptions} onReset={resetFilters} />
        }
      >
        <MatchResultsGrid
          status={status}
          profiles={profiles}
          pagination={pagination}
          onPageChange={setPage}
          onRetry={refetch}
          onResetFilters={resetFilters}
          emptyTitle="No profiles match your filters"
          emptyDescription="Try widening your age, fame, or location range."
        />
      </MatchPageLayout>
    </PageTransition>
  );
}
