import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

import StatCard from '../../components/Common/StatCard';
import { FileText, AlertTriangle, CheckCircle, Activity, Plus, ArrowRight } from 'lucide-react';

const UserDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            api.get(`/user/diagnoses/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    setHistory(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch diagnoses", err);
                    setLoading(false);
                });
        }
    }, [user]);

    // Calculate stats from real data
    const total = history.length;
    const high = history.filter(h => h.risk_level === 'High').length;
    const medium = history.filter(h => h.risk_level === 'Medium').length;
    const low = history.filter(h => h.risk_level === 'Low').length;

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Upload Banner */}
            <div style={{
                background: 'linear-gradient(to right, var(--primary-blue), var(--teal-gradient-end))',
                borderRadius: 'var(--card-radius)',
                padding: '32px',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: 'var(--card-shadow)'
            }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '8px' }}>Have a new problem?</h2>
                    <p style={{ opacity: 0.9, maxWidth: '500px' }}>Upload your problem or connect with an expert immediately.</p>
                </div>
                <button
                    onClick={() => navigate('/user/upload')}
                    style={{
                        backgroundColor: 'white',
                        color: 'var(--primary-blue)',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        fontWeight: '600',
                        fontSize: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}
                >
                    <Plus size={20} />
                    Upload New
                </button>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                <StatCard title="Total Diagnoses" value={total} icon={FileText} color="var(--primary-blue)" bg="#eff6ff" />
                <StatCard title="High Risk" value={high} icon={AlertTriangle} color="var(--risk-high)" bg="#fef2f2" />
                <StatCard title="Medium Risk" value={medium} icon={Activity} color="var(--risk-medium)" bg="#fff7ed" />
                <StatCard title="Low Risk" value={low} icon={CheckCircle} color="var(--risk-low)" bg="#f0f9ff" />
            </div>

            {/* Recent Diagnoses */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Recent Diagnoses</h3>
                    <button
                        onClick={() => navigate('/user/history')}
                        style={{
                            color: 'var(--primary-blue)',
                            background: 'none',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}
                    >
                        View All <ArrowRight size={16} />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {history.slice(0, 3).map((item) => (
                        <div
                            key={item.id}
                            className="card"
                            style={{
                                padding: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                transition: 'transform 0.2s',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '12px',
                                    backgroundColor: 'var(--bg-gray)',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h4 style={{ fontWeight: '600', marginBottom: '4px' }}>{item.title}</h4>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        {new Date(item.created_at).toLocaleDateString()} • {item.status}
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <span className="badge" style={{
                                    backgroundColor:
                                        item.risk_level === 'High' ? '#fef2f2' :
                                            item.risk_level === 'Medium' ? '#fff7ed' : '#f0f9ff',
                                    color:
                                        item.risk_level === 'High' ? 'var(--risk-high)' :
                                            item.risk_level === 'Medium' ? 'var(--risk-medium)' : 'var(--risk-low)'
                                }}>
                                    {item.risk_level} Risk
                                </span>
                                <ArrowRight size={20} color="var(--text-light)" />
                            </div>
                        </div>
                    ))}
                    {history.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No diagnoses found.</p>}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
