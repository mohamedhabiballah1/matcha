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

    useEffect(() => {
        loadProfile();
    }, []);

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
                birth_date: data.birth_date || '',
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
        if (tags.length >= 10) {
            setError('Maximum 10 tags allowed');
            return;
        }
        
        if (tags.some(t => t.name === tagName.toLowerCase())) {
            return;
        }
        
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
            const formData = new FormData();
            formData.append('picture', file);
            
            await profileAPI.uploadPicture(formData);
            loadProfile();
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const setAsProfile = async (pictureId) => {
        try {
            await profileAPI.setProfilePicture(pictureId);
            loadProfile();
        } catch (err) {
            setError(err.message);
        }
    };

    const deletePicture = async (pictureId) => {
        try {
            await profileAPI.deletePicture(pictureId);
            loadProfile();
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) return <div>Loading profile...</div>;
    if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
    if (!profile) return <div>Profile not found</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <h1>My Profile</h1>
            
            {error && (
                <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>
            )}
            
            <section style={{ marginBottom: '2rem' }}>
                <h2>Profile Information</h2>
                {editing ? (
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <label>
                                First Name:
                                <input
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </label>
                            <label>
                                Last Name:
                                <input
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </label>
                            <label>
                                Email:
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    required
                                />
                            </label>
                            <label>
                                Gender:
                                <select name="gender" value={formData.gender} onChange={handleInputChange}>
                                    <option value="">Select...</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </label>
                            <label>
                                Sexual Preference:
                                <select name="sexual_pref" value={formData.sexual_pref} onChange={handleInputChange}>
                                    <option value="">Select...</option>
                                    <option value="heterosexual">Heterosexual</option>
                                    <option value="homosexual">Homosexual</option>
                                    <option value="bisexual">Bisexual</option>
                                </select>
                            </label>
                            <label>
                                Bio:
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleInputChange}
                                    maxLength={500}
                                />
                            </label>
                            <label>
                                Birth Date:
                                <input
                                    type="date"
                                    name="birth_date"
                                    value={formData.birth_date}
                                    onChange={handleInputChange}
                                />
                            </label>
                            <label>
                                City:
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                />
                            </label>
                        </div>
                        <div style={{ marginTop: '1rem' }}>
                            <button type="submit">Save</button>
                            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                        </div>
                    </form>
                ) : (
                    <div>
                        <p><strong>Name:</strong> {profile.first_name} {profile.last_name}</p>
                        <p><strong>Email:</strong> {profile.email}</p>
                        <p><strong>Gender:</strong> {profile.gender || 'Not specified'}</p>
                        <p><strong>Sexual Preference:</strong> {profile.sexual_pref || 'Not specified'}</p>
                        <p><strong>Bio:</strong> {profile.bio || 'No bio yet'}</p>
                        <p><strong>Birth Date:</strong> {profile.birth_date || 'Not specified'}</p>
                        <p><strong>City:</strong> {profile.city || 'Not specified'}</p>
                        <p><strong>Fame Rating:</strong> {profile.fame_rating}</p>
                        <button onClick={() => setEditing(true)}>Edit Profile</button>
                    </div>
                )}
            </section>
            
            <section style={{ marginBottom: '2rem' }}>
                <h2>Tags</h2>
                <div style={{ marginBottom: '1rem' }}>
                    <input
                        type="text"
                        value={tagInput}
                        onChange={handleTagSearch}
                        placeholder="Search tags..."
                    />
                    {tagSearchResults.length > 0 && (
                        <div style={{ border: '1px solid #ccc', maxHeight: '150px', overflow: 'auto' }}>
                            {tagSearchResults.map(tag => (
                                <div
                                    key={tag.id}
                                    onClick={() => addTag(tag.name)}
                                    style={{ padding: '0.5rem', cursor: 'pointer' }}
                                >
                                    {tag.name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    {tags.map(tag => (
                        <span
                            key={tag.id}
                            style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.5rem',
                                margin: '0.25rem',
                                backgroundColor: '#e0e0e0',
                                borderRadius: '4px'
                            }}
                        >
                            #{tag.name}
                            <button
                                onClick={() => removeTag(tag.name)}
                                style={{ marginLeft: '0.5rem' }}
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            </section>
            
            <section style={{ marginBottom: '2rem' }}>
                <h2>Pictures</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                    {profile.pictures?.map(picture => (
                        <div key={picture.id} style={{ position: 'relative' }}>
                            <img
                                src={picture.url}
                                alt="Profile"
                                style={{
                                    width: '100%',
                                    height: '150px',
                                    objectFit: 'cover',
                                    borderRadius: '8px'
                                }}
                            />
                            {picture.is_profile && (
                                <div style={{
                                    position: 'absolute',
                                    top: '0.5rem',
                                    left: '0.5rem',
                                    backgroundColor: '#4CAF50',
                                    color: 'white',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px',
                                    fontSize: '0.75rem'
                                }}>
                                    Profile
                                </div>
                            )}
                            <div style={{ marginTop: '0.5rem' }}>
                                {!picture.is_profile && (
                                    <button onClick={() => setAsProfile(picture.id)}>
                                        Set as Profile
                                    </button>
                                )}
                                <button onClick={() => deletePicture(picture.id)}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                {profile.pictures?.length < 5 && (
                    <div style={{ marginTop: '1rem' }}>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePictureUpload}
                            disabled={uploading}
                        />
                        {uploading && <span>Uploading...</span>}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Profile;
