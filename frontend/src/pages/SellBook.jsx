import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksApi } from '../api/bookissApi';
import { useAuth } from '../context/AuthContext';

const MIN_CLIENT_PHOTOS = 3;
const MAX_PHOTOS = 5;

export default function SellBook() {
  const { isCompany } = useAuth();
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    author: '',
    category: '',
    description: '',
    price: '',
    stock: 1,
    bookCondition: 'NEW',
  });

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const handleFilesChange = (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0) return;

    setFiles((prev) => {
      const remainingSlots = MAX_PHOTOS - prev.length;
      if (remainingSlots <= 0) {
        setError(`You can upload at most ${MAX_PHOTOS} photos per listing.`);
        return prev;
      }
      if (selected.length > remainingSlots) {
        setError(`Only ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'} allowed (max ${MAX_PHOTOS}).`);
      } else {
        setError('');
      }
      return [...prev, ...selected.slice(0, remainingSlots)];
    });
  };

  const removeFileAt = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (files.length > MAX_PHOTOS) {
      setError(`You can upload at most ${MAX_PHOTOS} photos per listing.`);
      return;
    }

    if (!isCompany && files.length < MIN_CLIENT_PHOTOS) {
      setError(`Please upload between ${MIN_CLIENT_PHOTOS} and ${MAX_PHOTOS} photos for a second-hand book listing.`);
      return;
    }

    setLoading(true);
    try {
      const imageUrls = files.length > 0 ? await booksApi.uploadImages(files) : [];

      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
        imageUrls,
      };

      if (isCompany) {
        await booksApi.companyAdd(payload);
      } else {
        delete payload.bookCondition;
        await booksApi.clientSell(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not publish listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: '40px 24px', maxWidth: '640px' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>
        {isCompany ? 'Add Bookstore Inventory' : 'Sell a Second-Hand Book'}
      </h1>
      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div><label className="label">Title</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Author</label><input className="input" required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></div>
        <div><label className="label">Category</label><input className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
        <div><label className="label">Description</label><textarea className="textarea" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>

        <div className="grid-2" style={{ gap: '12px' }}>
          <div><label className="label">Price (₹)</label><input className="input" type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div><label className="label">Stock</label><input className="input" type="number" min="1" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
        </div>

        {isCompany && (
          <div>
            <label className="label">Condition</label>
            <select className="select" value={form.bookCondition} onChange={(e) => setForm({ ...form, bookCondition: e.target.value })}>
              <option value="NEW">New</option>
              <option value="SECOND_HAND">Second-Hand</option>
            </select>
          </div>
        )}

        <div>
          <label className="label">
            Cover & Condition Photos ({files.length}/{MAX_PHOTOS}{' '}
            {isCompany ? 'max' : `min ${MIN_CLIENT_PHOTOS}, max ${MAX_PHOTOS}`})
          </label>
          <input
            className="input"
            type="file"
            accept="image/*"
            multiple
            disabled={files.length >= MAX_PHOTOS}
            onChange={handleFilesChange}
          />
          {previews.length > 0 && (
            <div className="row" style={{ marginTop: '10px', gap: '8px' }}>
              {previews.map((src, idx) => (
                <div key={src} style={{ position: 'relative' }}>
                  <img
                    src={src}
                    alt={`Preview ${idx + 1}`}
                    style={{ width: '84px', height: '84px', objectFit: 'cover', border: '1px solid var(--border)' }}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '2px 6px', fontSize: '0.75rem', marginTop: '4px' }}
                    onClick={() => removeFileAt(idx)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="btn" disabled={loading} style={{ width: 'fit-content' }}>
          {loading ? 'Uploading & Publishing...' : 'Publish Listing'}
        </button>
      </form>
    </main>
  );
}