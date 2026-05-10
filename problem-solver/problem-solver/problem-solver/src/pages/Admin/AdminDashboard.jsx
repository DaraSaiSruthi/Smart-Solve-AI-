import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Users, UserPlus, FileText, AlertCircle, ArrowRight, User } from 'lucide-react';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        users: 0,
        experts: 0,
        pending: 0,
        issues: 0
    });
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, activityRes] = await Promise.all([
                    api.get('/admin/stats'),
                    api.get('/admin/activity')
                ]);

                if (statsRes.ok && activityRes.ok) {
                    const statsData = await statsRes.json();
                    const activityData = await activityRes.json();

                    setStats({
                        users: statsData.totalUsers,
                        experts: statsData.totalExperts,
                        pending: statsData.pendingRequests,
                        issues: statsData.openIssues
                    });
                    setActivity(activityData);
                }
            } catch (error) {
                console.error("Error fetching admin dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '8px' }}>Dashboard Overview</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Monitor and manage the platform</p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                {/* Total Users */}
                <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '160px' }}>
                    <div style={{ color: 'var(--primary-blue)' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', lineHeight: 1 }}>{stats.users}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Total Users</div>
                    </div>
                </div>

                {/* Total Experts */}
                <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '160px' }}>
                    <div style={{ color: 'var(--teal-gradient-end)' }}>
                        <User size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', lineHeight: 1 }}>{stats.experts}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Total Experts</div>
                    </div>
                </div>

                {/* Pending Requests */}
                <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '160px' }}>
                    <div style={{ color: 'var(--text-primary)' }}>
                        <UserPlus size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', lineHeight: 1 }}>{stats.pending}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Pending Requests</div>
                    </div>
                </div>

                {/* Open Issues - Red Accent */}
                <div className="card" style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '160px',
                    borderLeft: '4px solid var(--risk-high)'
                }}>
                    <div style={{ color: 'var(--risk-high)' }}>
                        <AlertCircle size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', lineHeight: 1 }}>{stats.issues}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Open Issues</div>
                    </div>
                </div>
            </div>

            {/* Shortcuts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div
                    className="card"
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px' }}
                    onClick={() => navigate('/admin/registrations')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'var(--bg-gray)', color: 'var(--text-primary)' }}>
                            <UserPlus size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontWeight: 'bold', fontSize: '1rem' }}>Expert Requests</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{stats.pending} pending approval{stats.pending !== 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <ArrowRight size={20} color="var(--text-light)" />
                </div>

                <div
                    className="card"
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px' }}
                    onClick={() => navigate('/admin/support')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#fef2f2', color: 'var(--risk-high)' }}>
                            <AlertCircle size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontWeight: 'bold', fontSize: '1rem' }}>Support Issues</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{stats.issues} need attention</p>
                        </div>
                    </div>
                    <ArrowRight size={20} color="var(--text-light)" />
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ color: 'var(--primary-blue)' }}>
                        <FileText size={20} />
                        {/* Replaced Activity icon with FileText or similar to match 'Recent Activity' title vibe, 
                    though screenshot shows a squiggly line icon (Activity). Let's use Activity from lucide. */}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Recent Activity</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {activity.map((item, index) => (
                        <div key={index} style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px',
                            backgroundColor: 'var(--bg-gray)',
                            borderRadius: '8px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary-blue)' }} />
                                <span style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>{item.description}</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                                {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))}
                    {activity.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No recent activity.</p>}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
