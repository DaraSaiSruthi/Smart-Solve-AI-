import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { HelpCircle, Reply, CheckCircle } from 'lucide-react';

const SupportIssues = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);

    useEffect(() => {
        api.get('/admin/support')
            .then(res => res.json())
            .then(data => { setIssues(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const handleResolve = async (id) => {
        setUpdating(id);
        try {
            const res = await api.patch(`/admin/support/${id}`, { status: 'resolved' });
            if (res.ok) {
                setIssues(prev => prev.map(i => i.id === id ? { ...i, status: 'resolved' } : i));
            }
        } catch {
            alert('Failed to update issue.');
        } finally {
            setUpdating(null);
        }
    };

    const getStatusStyle = (status) => {
        if (status === 'resolved') return { bg: '#f0fdf4', color: 'var(--status-active)' };
        if (status === 'open') return { bg: '#fef2f2', color: 'var(--risk-high)' };
        return { bg: '#fff7ed', color: 'var(--risk-medium)' };
    };

    const getStatusLabel = (status) => {
        if (status === 'open') return 'Open';
        if (status === 'resolved') return 'Resolved';
        return 'In Progress';
    };

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading support issues...</div>;

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '24px' }}>Support Issues</h1>

            {issues.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    No support issues found.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {issues.map((issue) => {
                        const style = getStatusStyle(issue.status);
                        return (
                            <div key={issue.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div style={{
                                        padding: '12px', borderRadius: '12px',
                                        backgroundColor: style.bg, color: style.color
                                    }}>
                                        {issue.status === 'resolved' ? <CheckCircle size={24} /> : <HelpCircle size={24} />}
                                    </div>

                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Support Issue</span>
                                            <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--text-light)' }} />
                                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                {new Date(issue.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '4px' }}>{issue.subject}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{
                                                fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px',
                                                backgroundColor: issue.user?.role === 'expert' ? '#eff6ff' : '#f3f4f6',
                                                color: issue.user?.role === 'expert' ? 'var(--primary-blue)' : 'var(--text-secondary)',
                                                fontWeight: '600', textTransform: 'uppercase'
                                            }}>
                                                {issue.user?.role || 'user'}
                                            </span>
                                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{issue.user?.name}</span>
                                        </div>
                                        {issue.message && (
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '500px' }}>
                                                {issue.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span className="badge" style={{ backgroundColor: style.bg, color: style.color }}>
                                        {getStatusLabel(issue.status)}
                                    </span>

                                    {issue.status !== 'resolved' && (
                                        <button
                                            onClick={() => handleResolve(issue.id)}
                                            disabled={updating === issue.id}
                                            style={{
                                                padding: '8px 16px', borderRadius: '8px',
                                                backgroundColor: 'white', border: '1px solid var(--border-color)',
                                                display: 'flex', alignItems: 'center', gap: '8px',
                                                fontWeight: '600', fontSize: '0.875rem', cursor: 'pointer',
                                                opacity: updating === issue.id ? 0.7 : 1
                                            }}
                                        >
                                            <Reply size={16} />
                                            {updating === issue.id ? '...' : 'Resolve'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SupportIssues;
