import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import StatCard from '../../components/Common/StatCard';
import { Activity, CheckCircle, MessageSquare, ArrowRight, Clock } from 'lucide-react';

const ExpertDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [expertData, setExpertData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.email) {
            api.get(`/expert/dashboard/${user.email}`)
                .then(res => res.json())
                .then(data => {
                    setExpertData(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch expert data", err);
                    setLoading(false);
                });
        }
    }, [user]);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading dashboard...</div>;
    if (!expertData || expertData.message) return (
        <div style={{ maxWidth: '520px', margin: '80px auto', textAlign: 'center' }}>
            <div className="card" style={{ padding: '48px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⏳</div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '12px' }}>Account Pending Approval</h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    Your expert account has been registered and is awaiting admin approval.
                    You will be able to access your dashboard once an administrator approves your profile.
                </p>
            </div>
        </div>
    );

    const requests = expertData.requests || [];
    // Active requests are Pending and Approved requests
    const activeRequests = requests.filter(r => r.status === 'Pending' || r.status === 'Approved').length;
    // Assuming 'sessions' comes from expert profile, or count approved requests
    const completedRequests = requests.filter(r => r.status === 'Resolved').length;
    const totalSessions = expertData.sessions;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Dashboard</h1>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <StatCard title="Active Requests" value={activeRequests} icon={Activity} color="var(--primary-blue)" bg="#eff6ff" />
                <StatCard title="Completed Requests" value={completedRequests} icon={CheckCircle} color="var(--status-active)" bg="#f0fdf4" />
                <StatCard title="Total Sessions" value={totalSessions} icon={MessageSquare} color="var(--teal-gradient-end)" bg="#ccfbf1" />
            </div>

            {/* New Requests Section */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>New Requests</h3>
                    <button
                        onClick={() => navigate('/expert/requests')}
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
                    {requests.map((req) => (
                        <div key={req.id} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '50%',
                                    backgroundColor: '#e0e7ff',
                                    color: 'var(--primary-blue)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 'bold'
                                }}>
                                    {req.diagnosis?.user?.name ? req.diagnosis.user.name.charAt(0) : '?'}
                                </div>
                                <div>
                                    <h4 style={{ fontWeight: '600', marginBottom: '4px' }}>{req.diagnosis?.title || 'Unknown Issue'}</h4>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {req.diagnosis?.description || 'User is reporting this issue. Click to view detailed diagnostics.'}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        <span>{req.diagnosis?.user?.name || 'Unknown User'}</span>
                                        <span>•</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Clock size={14} />
                                            <span>{new Date(req.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <span className="badge" style={{
                                    backgroundColor:
                                        req.diagnosis?.risk_level === 'High' ? '#fef2f2' :
                                            req.diagnosis?.risk_level === 'Medium' ? '#fff7ed' : '#f0f9ff',
                                    color:
                                        req.diagnosis?.risk_level === 'High' ? 'var(--risk-high)' :
                                            req.diagnosis?.risk_level === 'Medium' ? 'var(--risk-medium)' : 'var(--risk-low)'
                                }}>
                                    {req.diagnosis?.risk_level} Risk
                                </span>

                                <button
                                    onClick={() => navigate('/expert/requests')}
                                    style={{
                                        padding: '8px 16px',
                                        borderRadius: '8px',
                                        backgroundColor: 'var(--primary-blue)',
                                        color: 'white',
                                        fontWeight: '600',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Respond <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {requests.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No requests found.</p>}
                </div>
            </div>
        </div>
    );
};

export default ExpertDashboard;
