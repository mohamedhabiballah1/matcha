import { useRef, useState } from 'react';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { useToast } from '../../context/ToastContext';
import { profileAPI } from '../../api/profile';
import './PicturesSection.css';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

/**
 * Uploads/deletes/sets-profile-picture act immediately (no separate
 * "Save" step - each button click is its own request), then tells the
 * parent to refresh the session so the header avatar and the rest of
 * the app stay in sync.
 */
export function PicturesSection({ pictures, onChanged }) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const slots = [...pictures];
  const canAddMore = slots.length < 5;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again later
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.show('Only JPEG, PNG, GIF, and WebP images are allowed.', { variant: 'error' });
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.show('Image must be 5MB or smaller.', { variant: 'error' });
      return;
    }

    const formData = new FormData();
    formData.append('picture', file);

    setUploading(true);
    try {
      await profileAPI.uploadPicture(formData);
      await onChanged();
    } catch (err) {
      toast.show(err.message || 'Failed to upload picture.', { variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleSetProfile = async (id) => {
    setBusyId(id);
    try {
      await profileAPI.setProfilePicture(id);
      await onChanged();
    } catch (err) {
      toast.show(err.message || 'Failed to update profile picture.', { variant: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await profileAPI.deletePicture(id);
      await onChanged();
    } catch (err) {
      toast.show(err.message || 'Failed to delete picture.', { variant: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <p className="matcha-pictures__hint">
        Up to 5 pictures. Pick one as your profile picture - you need at least one to like
        other people.
      </p>

      <div className="matcha-pictures__grid">
        {slots.map((pic) => (
          <div key={pic.id} className="matcha-pictures__item">
            <img src={pic.url} alt="" className="matcha-pictures__image" />
            {pic.is_profile && <span className="matcha-pictures__badge">Profile</span>}

            {busyId === pic.id ? (
              <div className="matcha-pictures__overlay">
                <Spinner size={20} />
              </div>
            ) : (
              <div className="matcha-pictures__actions">
                {!pic.is_profile && (
                  <button type="button" onClick={() => handleSetProfile(pic.id)} title="Set as profile picture">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </button>
                )}
                <button type="button" onClick={() => handleDelete(pic.id)} title="Delete picture" aria-label="Delete picture">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            className="matcha-pictures__add"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Spinner size={20} />
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>Add photo</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}
