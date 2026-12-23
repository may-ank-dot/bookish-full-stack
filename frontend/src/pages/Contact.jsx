import { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'General', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', topic: 'General', message: '' });
  };

  return (
    <main className="container" style={{ padding: '56px 24px', maxWidth: '760px' }}>
      <p className="hero-eyebrow">Contact</p>
      <h1 style={{ fontSize: '2.4rem', marginBottom: '12px' }}>Contact Us</h1>
      <p className="muted" style={{ marginBottom: '32px' }}>
        Questions about listing books, registering your bookstore, or reporting an issue? Send us a message below.
      </p>

      {sent ? (
        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Message received</h3>
          <p className="muted" style={{ marginBottom: '16px' }}>
            Thank you for reaching out. We’ll get back to you as soon as possible.
          </p>
          <button className="btn-outline" onClick={() => setSent(false)}>Send another message</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="grid-2" style={{ gap: '14px' }}>
            <div>
              <label className="label">Full Name</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Topic</label>
            <select className="select" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
              <option>General</option>
              <option>Bookstore Onboarding</option>
              <option>Account or Listing Issue</option>
              <option>Privacy & Safety</option>
            </select>
          </div>

          <div>
            <label className="label">Message</label>
            <textarea className="textarea" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>

          <button type="submit" className="btn" style={{ width: 'fit-content' }}>Send Message</button>
        </form>
      )}
    </main>
  );
}