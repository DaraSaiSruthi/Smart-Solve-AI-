import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Search, Calendar } from 'lucide-react';

const AVATAR_COLORS = [
  { bg: '#e0e7ff', color: '#3730a3' },
  { bg: '#eff6ff', color: '#1d4ed8' },
  { bg: '#f3e8ff', color: '#7e22ce' },
  { bg: '#e0f2fe', color: '#0369a1' },
  { bg: '#f1f5f9', color: '#475569' },
];

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api.get('/admin/users')
      .then(res => res.json())
      .then(data => {
        console.log("ManageUsers data received:", data);
        setUsers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("ManageUsers fetch error:", err);
        setLoading(false);
      });
  }, []);

  const filteredUsers = users.filter(u => {
    const nameStr = u.name ? String(u.name).toLowerCase() : '';
    const emailStr = u.email ? String(u.email).toLowerCase() : '';
    const searchStr = searchTerm ? searchTerm.toLowerCase() : '';
    return nameStr.includes(searchStr) || emailStr.includes(searchStr);
  });

  if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading users...</div>;

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '24px' }}>Manage Users</h1>

      <div style={{ position: 'relative', marginBottom: '32px' }}>
        <Search size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-light)' }} />
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%', padding: '16px 16px 16px 48px',
            borderRadius: '12px', border: '1px solid var(--border-color)',
            fontSize: '1rem', outline: 'none', backgroundColor: 'white'
          }}
        />
      </div>

      {filteredUsers.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
          {searchTerm ? 'No users match your search.' : 'No users found.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredUsers.map((user, idx) => {
            const colorSet = AVATAR_COLORS[idx % AVATAR_COLORS.length];
            return (
              <div key={user.id} className="card" style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', padding: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '50%',
                    backgroundColor: colorSet.bg, color: colorSet.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.25rem', fontWeight: 'bold'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{user.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user.email}</p>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--text-primary)' }}>
                    {user._count?.diagnoses ?? 0} diagnoses
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', marginTop: '4px', color: 'var(--text-light)', fontSize: '0.85rem' }}>
                    <Calendar size={14} />
                    <span>{new Date(user.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
