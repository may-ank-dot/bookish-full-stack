import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientApi, companyApi } from '../api/bookissApi';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { isClient, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const req = isClient ? clientApi.getProfile() : companyApi.getMe();
    req.then((res) => setProfile(res.data));
  }, [isClient]);

  const updateProfile = async (e) => {
    e.preventDefault();
    await clientApi.updateProfile({
      firstName: profile.firstName, lastName: profile.lastName,
      phone: profile.phone, city: profile.city, locality: profile.locality,
      state: profile.state, country: profile.country, zip: profile.zip,
    });
    setMsg('Profile updated.');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    await clientApi.changePassword(passwords);
    setPasswords({ oldPassword: '', newPassword: '' });
    setMsg('Password changed.');
  };

  const deleteAccount = async () => {
    if (!window.confirm('Permanently delete your account?')) return;
    await clientApi.deleteProfile();
    logout();
    navigate('/auth');
  };

  if (!profile) return <main className="container" style={{ padding: '40px 24px' }}><p className="muted">Loading profile...</p></main>;

  return (
    <main className="container" style={{ padding: '40px 24px', maxWidth: '640px' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Profile</h1>
      {msg && <p style={{ color: 'var(--accent)', marginBottom: '12px' }}>{msg}</p>}

      {isClient ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <form onSubmit={updateProfile} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div><label className="label">First Name</label><input className="input" value={profile.firstName || ''} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} /></div>
              <div><label className="label">Last Name</label><input className="input" value={profile.lastName || ''} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} /></div>
            </div>
            <div><label className="label">Phone</label><input className="input" value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div><label className="label">City</label><input className="input" value={profile.city || ''} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></div>
              <div><label className="label">Locality / Neighborhood</label><input className="input" value={profile.locality || ''} onChange={(e) => setProfile({ ...profile, locality: e.target.value })} /></div>
              <div><label className="label">State</label><input className="input" value={profile.state || ''} onChange={(e) => setProfile({ ...profile, state: e.target.value })} /></div>
              <div><label className="label">Country</label><input className="input" value={profile.country || ''} onChange={(e) => setProfile({ ...profile, country: e.target.value })} /></div>
              <div><label className="label">PIN / Zip</label><input className="input" value={profile.zip || ''} onChange={(e) => setProfile({ ...profile, zip: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn" style={{ width: 'fit-content' }}>Save Changes</button>
          </form>

          <form onSubmit={changePassword} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Change Password</h3>
            <input className="input" type="password" placeholder="Old password" required value={passwords.oldPassword} onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })} />
            <input className="input" type="password" placeholder="New password" required value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            <button type="submit" className="btn-outline" style={{ width: 'fit-content' }}>Update Password</button>
          </form>

          <button onClick={deleteAccount} className="btn-danger" style={{ width: 'fit-content' }}>Delete Account</button>
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ fontSize: '1.4rem' }}>{profile.brandName}</h3>
          <p className="muted">{profile.email}</p>
          <p>{profile.address}, {profile.city} ({profile.zip})</p>
          <p>Phone: {profile.phone}</p>
        </div>
      )}
    </main>
  );
}