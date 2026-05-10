import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Star, Shield } from 'lucide-react';

const ManageExperts = () => {
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/experts')
            .then(res => res.json())
            .then(data => { setExperts(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading experts...</div>;

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '24px' }}>Manage Experts</h1>

            {experts.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    No experts found. Approve expert registrations first.
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                    {experts.map((expert) => (
                        <div key={expert.id} className="card" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '16px' }}>
                                <div style={{
                                    width: '80px', height: '80px', borderRadius: '50%',
                                    backgroundColor: '#eff6ff', color: 'var(--primary-blue)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '2rem', fontWeight: 'bold', marginBottom: '16px'
                                }}>
                                    {expert.name.charAt(0)}
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '4px' }}>{expert.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{expert.skill_area}</p>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 'bold', fontSize: '1.1rem' }}>
                                        <Star size={16} fill="#eab308" color="#eab308" />
                                        {expert.rating.toFixed(1)}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Rating</div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1, borderLeft: '1px solid var(--border-color)' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{expert.sessions}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Sessions</div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1, borderLeft: '1px solid var(--border-color)' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{expert._count?.requests || 0}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Req</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span className="badge" style={{
                                    backgroundColor: expert.availability ? '#f0fdf4' : '#fef2f2',
                                    color: expert.availability ? 'var(--status-active)' : 'var(--risk-high)'
                                }}>
                                    {expert.availability ? 'Active Now' : 'Offline'}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                    <Shield size={14} />
                                    <span>{expert.status}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ManageExperts;
