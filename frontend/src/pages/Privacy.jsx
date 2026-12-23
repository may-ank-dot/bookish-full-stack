export default function Privacy() {
  return (
    <main className="container" style={{ padding: '56px 24px', maxWidth: '760px' }}>
      <p className="hero-eyebrow">Legal</p>
      <h1 style={{ fontSize: '2.4rem', marginBottom: '20px' }}>Privacy Policy</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.96rem' }}>
        <p><strong>Phone Number Protection:</strong> For individual Reader (Client) listings, your phone number is never returned in public search results. It is only shared with a specific buyer after you explicitly accept their buy inquiry.</p>
        <p><strong>Bookstore Listings:</strong> Verified Bookstore (Company) accounts opt to display their store phone number and address publicly so customers can call or message via WhatsApp.</p>
        <p><strong>Location Data:</strong> Your city and PIN code are used solely to show nearby listings and help buyers discover books available for local pickup.</p>
        <p><strong>Account Control:</strong> You may update your profile details, change your password, or permanently delete your account at any time from your Profile page.</p>
      </div>
    </main>
  );
}