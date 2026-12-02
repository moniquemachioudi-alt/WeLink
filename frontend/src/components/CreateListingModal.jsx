import React, { useState } from 'react';
import { CATEGORIES, createListing } from '../api/marketplace';

// The "+ Create new listing" form. Sends multipart FormData so a photo can be included.
function CreateListingModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', price: '', category: 'Class material', postal_code: '',
    location_text: '', description: '', lease_start: '', lease_end: '', bedrooms: '',
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // one handler for every text input: uses the input's name attribute
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // quick checks here; the server validates again
    if (!form.title.trim()) return setError('Please add a title');
    if (form.price === '' || Number(form.price) < 0) return setError('Please add a valid price');
    if (!form.postal_code.trim()) return setError('Please add your postal code, it puts your listing on the map');

    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '') fd.append(key, value);
    });
    if (photo) fd.append('image', photo);

    setSaving(true);
    try {
      await createListing(fd);
      onCreated();
    } catch (err) {
      setError(err.message); // e.g. "We couldn't find the postal code ..."
      setSaving(false);
    }
  };

  const isHousing = form.category === 'Housing';

  return (
    <div className="mk-overlay" onClick={onClose}>
      <form className="mk-modal mk-form" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className="mk-close" onClick={onClose} aria-label="Close">×</button>
        <h2>Create new listing</h2>

        <label>Title *
          <input name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="COMP 307 textbook" />
        </label>

        <div className="mk-row">
          <label>{isHousing ? 'Rent per month ($) *' : 'Price ($) *'}
            <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} />
          </label>
          <label>Category *
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <div className="mk-row">
          <label>Postal code *
            <input name="postal_code" value={form.postal_code} onChange={handleChange} maxLength={7} placeholder="H3A 0G4" />
          </label>
          <label>Neighbourhood (optional)
            <input name="location_text" value={form.location_text} onChange={handleChange} maxLength={100} placeholder="Plateau" />
          </label>
        </div>

        {isHousing && (
          <div className="mk-row">
            <label>Lease start <input name="lease_start" type="date" value={form.lease_start} onChange={handleChange} /></label>
            <label>Lease end <input name="lease_end" type="date" value={form.lease_end} onChange={handleChange} /></label>
            <label>Bedrooms <input name="bedrooms" type="number" min="0" max="20" value={form.bedrooms} onChange={handleChange} /></label>
          </div>
        )}

        <label>Description
          <textarea name="description" rows={3} maxLength={2000} value={form.description} onChange={handleChange} />
        </label>

        <label>Photo (JPG, PNG or WebP, max 5 MB)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
        </label>
        {preview && <img className="mk-preview" src={preview} alt="Preview" />}

        {error && <p className="mk-error">{error}</p>}

        <button type="submit" className="mk-btn" disabled={saving}>{saving ? 'Posting…' : 'Post listing'}</button>
      </form>
    </div>
  );
}

export default CreateListingModal;
