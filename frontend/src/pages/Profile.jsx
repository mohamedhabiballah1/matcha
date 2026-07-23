import { useState, useEffect } from 'react';
import { profileAPI } from '../api/client';

function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        gender: '',
        sexual_pref: '',
        bio: '',
        birth_date: '',
        city: ''
    });
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState('');
    const [tagSearchResults, setTagSearchResults] = useState([]);
    const [uploading, setUploading] = useState(false);

    useEffect(() => { loadProfile(); }, []);

    const loadProfile = async () => {
        try {
            const data = await profileAPI.getProfile();
            setProfile(data);
            setFormData({
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                email: data.email || '',
                gender: data.gender || '',
                sexual_pref: data.sexual_pref || '',
                bio: data.bio || '',
                birth_date: data.birth_date ? data.birth_date.split('T')[0] : '',
                city: data.city || ''
            });
            setTags(data.tags || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await profileAPI.updateProfile(formData);
            setEditing(false);
            loadProfile();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleTagSearch = async (e) => {
        const value = e.target.value;
        setTagInput(value);
        if (value.length >= 2) {
            try {
                const data = await profileAPI.searchTags(value);
                setTagSearchResults(data.tags);
            } catch (err) {
                console.error('Tag search failed:', err);
            }
        } else {
            setTagSearchResults([]);
        }
    };

    const addTag = async (tagName) => {
        if (tags.length >= 10) { setError('Maximum 10 tags allowed'); return; }
        if (tags.some(t => t.name === tagName.toLowerCase())) return;
        try {
            const newTags = [...tags.map(t => t.name), tagName];
            const data = await profileAPI.updateTags(newTags);
            setTags(data.tags);
            setTagInput('');
            setTagSearchResults([]);
        } catch (err) {
            setError(err.message);
        }
    };

    const removeTag = async (tagName) => {
        try {
            const newTags = tags.filter(t => t.name !== tagName).map(t => t.name);
            const data = await profileAPI.updateTags(newTags);
            setTags(data.tags);
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePictureUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('picture', file);
            await profileAPI.uploadPicture(fd);
            loadProfile();
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const setAsProfile = async (pictureId) => {
        try { await profileAPI.setProfilePicture(pictureId); loadProfile(); }
        catch (err) { setError(err.message); }
    };

    const deletePicture = async (pictureId) => {
        try { await profileAPI.deletePicture(pictureId); loadProfile(); }
        catch (err) { setError(err.message); }
    };

    if (loading) return <div className="page"><div className="skeleton" style={{ height: '200px' }} /></div>;

    return (
        <div className="page">
            <div className="flex items-center justify-between mb-3">
                <h1>My Profile</h1>
                {!editing && (
                    <button onClick={() => setEditing(true)}>Edit Profile</button>
                )}
            </div>

            {error && (
                <div className="toast error" onClick={() => setError(null)}>{error}</div>
            )}

            <section className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                {editing ? (
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label>First Name</label>
                                <input type="text" name="first_name" value={formData.first_name}
                                    onChange={handleInputChange} required />
                            </div>
                            <div>
                                <label>Last Name</label>
                                <input type="text" name="last_name" value={formData.last_name}
                                    onChange={handleInputChange} required />
                            </div>
                            <div>
                                <label>Email</label>
                                <input type="email" name="email" value={formData.email}
                                    onChange={handleInputChange} required />
                            </div>
                            <div>
                                <label>Birth Date</label>
                                <input type="date" name="birth_date" value={formData.birth_date}
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label>Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleInputChange}>
                                    <option value="">Select...</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label>Sexual Preference</label>
                                <select name="sexual_pref" value={formData.sexual_pref} onChange={handleInputChange}>
                                    <option value="">Select...</option>
                                    <option value="heterosexual">Heterosexual</option>
                                    <option value="homosexual">Homosexual</option>
                                    <option value="bisexual">Bisexual</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label>City</label>
                                <input type="text" name="city" value={formData.city}
                                    onChange={handleInputChange} placeholder="Your city" />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label>Bio (max 500 chars)</label>
                                <textarea name="bio" value={formData.bio} onChange={handleInputChange}
                                    maxLength={500} rows={3} />
                            </div>
                        </div>
                        <div className="flex gap-1">
                            <button type="submit" className="primary">Save</button>
                            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                        </div>
                    </form>
                ) : (
                    <div>
                        <div className="flex gap-2 items-center mb-2">
                            <div className="avatar xl">
                                {profile.pictures?.find(p => p.is_profile) ? (
                                    <img src={profile.pictures.find(p => p.is_profile).url} alt="" />
                                ) : (
                                    <span>{profile.first_name?.[0]}</span>
                                )}
                            </div>
                            <div>
                                <h2 style={{ fontSize: '1.25rem' }}>{profile.first_name} {profile.last_name}</h2>
                                <p className="text-muted text-sm">@{profile.email}</p>
                            </div>
                        </div>
                        <div className="grid grid-2" style={{ gap: '0.75rem' }}>
                            <div><span className="text-muted text-sm">Gender:</span> {profile.gender || 'Not specified'}</div>
                            <div><span className="text-muted text-sm">Preference:</span> {profile.sexual_pref || 'Not specified'}</div>
                            <div><span className="text-muted text-sm">Birth Date:</span> {profile.birth_date ? new Date(profile.birth_date).toLocaleDateString() : 'Not specified'}</div>
                            <div><span className="text-muted text-sm">City:</span> {profile.city || 'Not specified'}</div>
                            <div><span className="text-muted text-sm">Fame Rating:</span> <span style={{ color: 'var(--color-accent)' }}>{profile.fame_rating}</span></div>
                        </div>
                        {profile.bio && (
                            <p className="mt-2" style={{ color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
                                {profile.bio}
                            </p>
                        )}
                    </div>
                )}
            </section>

            <section className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h2 className="mb-2">Tags</h2>
                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                    <input type="text" value={tagInput} onChange={handleTagSearch}
                        placeholder="Search tags (min 2 chars)..." />
                    {tagSearchResults.length > 0 && (
                        <div style={{
                            position: 'absolute', top: '100%', left: 0, right: 0,
                            background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)', maxHeight: '150px', overflow: 'auto', zIndex: 10
                        }}>
                            {tagSearchResults.map(tag => (
                                <div key={tag.id} onClick={() => addTag(tag.name)}
                                    style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', borderBottom: '1px solid var(--color-border)' }}
                                    onMouseEnter={e => e.target.style.background = 'var(--color-surface-hover)'}
                                    onMouseLeave={e => e.target.style.background = 'transparent'}>
                                    #{tag.name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex flex-wrap gap-1">
                    {tags.map(tag => (
                        <span key={tag.id} className="tag">
                            #{tag.name}
                            <button onClick={() => removeTag(tag.name)}
                                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', padding: '0 4px', fontSize: '1rem' }}>
                                ×
                            </button>
                        </span>
                    ))}
                    {tags.length === 0 && <span className="text-muted text-sm">No tags added yet</span>}
                </div>
            </section>

            <section className="card" style={{ padding: '1.5rem' }}>
                <h2 className="mb-2">Pictures ({profile.pictures?.length || 0}/5)</h2>
                <div className="grid-auto">
                    {profile.pictures?.map(picture => (
                        <div key={picture.id} className="card" style={{ position: 'relative' }}>
                            <img src={picture.url} alt="Profile"
                                style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                            {picture.is_profile && (
                                <span className="badge online"
                                    style={{ position: 'absolute', top: '0.5rem', left: '0.5rem' }}>
                                    Profile
                                </span>
                            )}
                            <div className="flex gap-1" style={{ padding: '0.5rem' }}>
                                {!picture.is_profile && (
                                    <button onClick={() => setAsProfile(picture.id)} style={{ flex: 1, fontSize: '0.75rem' }}>
                                        Set as Profile
                                    </button>
                                )}
                                <button onClick={() => deletePicture(picture.id)}
                                    className="danger" style={{ flex: 1, fontSize: '0.75rem' }}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                {(profile.pictures?.length || 0) < 5 && (
                    <div className="mt-2">
                        <label style={{ cursor: 'pointer' }}>
                            <span className="primary" style={{
                                display: 'inline-block', padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-sm)', cursor: 'pointer'
                            }}>
                                {uploading ? 'Uploading...' : 'Upload Picture'}
                            </span>
                            <input type="file" accept="image/*" onChange={handlePictureUpload}
                                disabled={uploading} style={{ display: 'none' }} />
                        </label>
                        <span className="text-muted text-sm" style={{ marginLeft: '0.5rem' }}>
                            Max 5MB. JPG, PNG, GIF, or WebP.
                        </span>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Profile;
