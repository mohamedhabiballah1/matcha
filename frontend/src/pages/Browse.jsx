import { useState, useEffect } from 'react';
import { browseAPI } from '../api/client';

function Browse({ onViewProfile }) {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [sortOptions, setSortOptions] = useState([]);
    const [filters, setFilters] = useState({
        sort_by: 'match_score',
        age_min: 18,
        age_max: 100,
        fame_min: 0,
        fame_max: 100,
        location: '',
        tags: '',
        page: 1
    });

    useEffect(() => { loadSortOptions(); }, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { loadProfiles(); }, [filters]);

    const loadSortOptions = async () => {
        try {
            const data = await browseAPI.getSortOptions();
            setSortOptions(data.options);
        } catch (err) {
            console.error('Failed to load sort options:', err);
        }
    };

    const loadProfiles = async () => {
        setLoading(true);
        try {
            const data = await browseAPI.getSuggestions(filters);
            setProfiles(data.profiles);
            setPagination(data.pagination);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    const formatDistance = (distance) => {
        if (!distance) return 'Unknown';
        if (distance < 1) return `${Math.round(distance * 1000)}m`;
        return `${distance.toFixed(1)}km`;
    };

    const calculateAge = (birthDate) => {
        if (!birthDate) return '?';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        return age;
    };

    return (
        <div className="page">
            <h1 className="mb-2">Browse Profiles</h1>

            <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                    <div>
                        <label>Sort By</label>
                        <select value={filters.sort_by} onChange={(e) => handleFilterChange('sort_by', e.target.value)}>
                            {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label>Age Min</label>
                        <input type="number" min="18" max="100" value={filters.age_min}
                            onChange={(e) => handleFilterChange('age_min', parseInt(e.target.value) || 18)} />
                    </div>
                    <div>
                        <label>Age Max</label>
                        <input type="number" min="18" max="100" value={filters.age_max}
                            onChange={(e) => handleFilterChange('age_max', parseInt(e.target.value) || 100)} />
                    </div>
                    <div>
                        <label>Fame Min</label>
                        <input type="number" min="0" max="100" value={filters.fame_min}
                            onChange={(e) => handleFilterChange('fame_min', parseInt(e.target.value) || 0)} />
                    </div>
                    <div>
                        <label>Fame Max</label>
                        <input type="number" min="0" max="100" value={filters.fame_max}
                            onChange={(e) => handleFilterChange('fame_max', parseInt(e.target.value) || 100)} />
                    </div>
                    <div>
                        <label>Location</label>
                        <input type="text" placeholder="City name" value={filters.location}
                            onChange={(e) => handleFilterChange('location', e.target.value)} />
                    </div>
                    <div>
                        <label>Tags (comma-separated)</label>
                        <input type="text" placeholder="vegan, geek, ..." value={filters.tags}
                            onChange={(e) => handleFilterChange('tags', e.target.value)} />
                    </div>
                </div>
            </div>

            <p className="text-muted text-sm mb-2">Found {pagination.total} profiles</p>

            {loading ? (
                <div className="grid-auto">
                    {[1,2,3,4,5,6].map(i => (
                        <div key={i} className="card">
                            <div className="skeleton" style={{ height: '200px' }} />
                            <div style={{ padding: '1rem' }}>
                                <div className="skeleton mb-1" style={{ height: '20px', width: '60%' }} />
                                <div className="skeleton" style={{ height: '14px', width: '40%' }} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="empty-state">
                    <p style={{ color: 'var(--color-danger)' }}>{error}</p>
                    <button className="mt-2" onClick={loadProfiles}>Retry</button>
                </div>
            ) : profiles.length === 0 ? (
                <div className="empty-state">
                    <h3>No profiles found</h3>
                    <p className="text-muted">Try adjusting your filters</p>
                </div>
            ) : (
                <>
                    <div className="grid-auto">
                        {profiles.map(profile => (
                            <div key={profile.id} className="card" style={{ cursor: 'pointer' }}
                                onClick={() => onViewProfile(profile.id)}>
                                <div style={{
                                    height: '200px', backgroundColor: 'var(--color-border)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
                                }}>
                                    {profile.profile_picture ? (
                                        <img src={profile.profile_picture} alt={profile.username}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <span style={{ fontSize: '3rem', color: 'var(--color-text-muted)' }}>👤</span>
                                    )}
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 style={{ fontSize: '1rem', margin: 0 }}>
                                            {profile.first_name} {profile.last_name}, {calculateAge(profile.birth_date)}
                                        </h3>
                                        {profile.is_online && <span className="online-dot" />}
                                    </div>
                                    <p className="text-muted text-sm" style={{ margin: '0 0 0.5rem 0' }}>
                                        @{profile.username}
                                    </p>
                                    <div className="flex gap-1 flex-wrap mb-1">
                                        <span className="text-xs text-muted">📍 {formatDistance(profile.distance)}</span>
                                        <span className="text-xs text-muted">🏷️ {profile.shared_tags}</span>
                                        <span className="text-xs" style={{ color: 'var(--color-accent)' }}>⭐ {profile.fame_rating}</span>
                                    </div>
                                    {profile.bio && (
                                        <p className="text-sm text-muted" style={{
                                            display: '-webkit-box', WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: '0.5rem 0 0 0'
                                        }}>
                                            {profile.bio}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {pagination.pages > 1 && (
                        <div className="flex justify-center gap-1 mt-3">
                            <button disabled={pagination.page === 1}
                                onClick={() => handlePageChange(pagination.page - 1)}>
                                ← Prev
                            </button>
                            <span className="text-sm" style={{ padding: '0.5rem 1rem' }}>
                                {pagination.page} / {pagination.pages}
                            </span>
                            <button disabled={pagination.page === pagination.pages}
                                onClick={() => handlePageChange(pagination.page + 1)}>
                                Next →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Browse;
