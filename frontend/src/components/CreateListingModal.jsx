// Anastasia Burtovyy
import React, { useState } from 'react';
import { CATEGORIES, createListing, lookupPostalCode, normalizePostalCode } from '../api/marketplace';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024; // the server also refuses anything bigger than 5 MB

// Phone photos are often 3-10 MB. Shrink big ones in the browser (max 1600 px wide/tall, JPEG)
// so the upload is quick and always under the server's limit. Small photos are sent untouched.
async function shrinkImage(file) {
  if (file.size <= 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // PNGs with transparent parts would turn black as JPEG otherwise
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // if anything goes wrong, just send the original
  }
}

// The "+ Create new listing" form. Sends multipart FormData so a photo can be included.
function CreateListingModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', price: '', category: 'Class material', postal_code: '',
    location_text: '', contact_info: '', description: '', lease_start: '', lease_end: '', bedrooms: '',
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // one handler for every text input: uses the input's name attribute
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      e.target.value = '';
      return setError('The photo must be a JPG, PNG or WebP image');
    }
    const small = await shrinkImage(file);
    if (small.size > MAX_BYTES) {
      e.target.value = '';
      return setError('That photo is too large. Please choose one under 5 MB.');
    }
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(small);
    setPreview(URL.createObjectURL(small));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // quick checks here; the server validates again
    if (!form.title.trim()) return setError('Please add a title');
    if (form.price === '' || Number(form.price) < 0) return setError('Please add a valid price');
    if (!normalizePostalCode(form.postal_code)) {
      return setError('Please add a valid Canadian postal code, like H3A 0G4. It puts your listing on the map.');
    }
    if (!form.contact_info.trim()) {
      return setError('Please add a phone number or email so buyers can contact you.');
    }

    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '') fd.append(key, value);
    });
    if (photo) fd.append('image', photo);

    setSaving(true);
    try {
      // the browser finds the pin position (works even when the server can't reach the lookup services)
      const spot = await lookupPostalCode(form.postal_code);
      if (spot) {
        fd.append('latitude', spot.latitude);
        fd.append('longitude', spot.longitude);
      }
      const res = await createListing(fd);
      onCreated(res); // res.warning is set if the postal code could not be placed on the map
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const isHousing = form.category === 'Housing';

  return (
    <div className="mk-overlay" onClick={onClose}>
      <form className="mk-modal mk-form" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className="mk-close" onClick={onClose} aria-label="Close">×</button>

        <div className="mk-form-head">
          <h2>Create new listing</h2>
        </div>

        {/* the fields scroll; the Save button below stays visible */}
        <div className="mk-form-body">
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

          <label>Contact info (phone or email) *
            <input
              name="contact_info"
              value={form.contact_info}
              onChange={handleChange}
              maxLength={150}
              placeholder="(514) 555-0199 or you@mail.mcgill.ca"
            />
          </label>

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

          <label>Photo (JPG, PNG or WebP)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
          </label>
          {preview && <img className="mk-preview" src={preview} alt="Preview" />}
        </div>

        <div className="mk-form-footer">
          {error && <p className="mk-error">{error}</p>}
          <div className="mk-form-buttons">
            <button type="button" className="mk-btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="mk-btn" disabled={saving}>{saving ? 'Saving…' : 'Save listing'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CreateListingModal;
