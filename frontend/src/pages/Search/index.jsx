import { useState, useEffect } from 'react';
import { PageTransition } from '../../components/motion/PageTransition';
import { MatchPageLayout } from '../../components/matching/MatchPageLayout';
import { MatchResultsGrid } from '../../components/matching/MatchResultsGrid';
import { SearchFilters } from './SearchFilters';
import { searchAPI } from '../../api/search';
import { useMatchResults } from '../../hooks/useMatchResults';

const DEFAULT_FILTERS = {
  ageMin: 18,
  ageMax: 100,
  fameMin: 0,
  fameMax: 100,
  location: '',
  tags: [],
  sortBy: 'match_score',
  gender: '',
  sexualPref: '',
  hasBio: false,
  isOnline: false,
  hasProfilePicture: false,
};

const DEFAULT_OPTIONS = {
  sortOptions: [{ value: 'match_score', label: 'Best match' }],
  genderOptions: [],
  sexualPrefOptions: [],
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
    gender: params.get('gender') || '',
    sexualPref: params.get('sexual_pref') || '',
    hasBio: params.get('has_bio') === 'true',
    isOnline: params.get('is_online') === 'true',
    hasProfilePicture: params.get('has_profile_picture') === 'true',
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
  if (filters.gender) params.gender = filters.gender;
  if (filters.sexualPref) params.sexual_pref = filters.sexualPref;
  if (filters.hasBio) params.has_bio = true;
  if (filters.isOnline) params.is_online = true;
  if (filters.hasProfilePicture) params.has_profile_picture = true;
  if (page > 1) params.page = page;
  return params;
}

export default function Search() {
  const [options, setOptions] = useState(DEFAULT_OPTIONS);

  useEffect(() => {
    searchAPI
      .getFilterOptions()
      .then((data) =>
        setOptions({
          sortOptions: data.sortOptions || DEFAULT_OPTIONS.sortOptions,
          genderOptions: data.genderOptions || [],
          sexualPrefOptions: data.sexualPrefOptions || [],
        })
      )
      .catch(() => {
        /* keep the default options if this fails */
      });
  }, []);

  const { filters, updateFilters, resetFilters, pagination, setPage, profiles, status, refetch } = useMatchResults({
    defaultFilters: DEFAULT_FILTERS,
    parseFilters,
    buildParams: (f, page) => ({ ...buildParams(f, page), sort_order: 'DESC', limit: 20 }),
    fetchFn: searchAPI.search,
  });

  return (
    <PageTransition>
      <MatchPageLayout
        title="Search"
        filterPanel={
          <SearchFilters filters={filters} onChange={updateFilters} options={options} onReset={resetFilters} />
        }
      >
        <MatchResultsGrid
          status={status}
          profiles={profiles}
          pagination={pagination}
          onPageChange={setPage}
          onRetry={refetch}
          onResetFilters={resetFilters}
          emptyTitle="No profiles match your search"
          emptyDescription="Try loosening a filter or two."
        />
      </MatchPageLayout>
    </PageTransition>
  );
}
