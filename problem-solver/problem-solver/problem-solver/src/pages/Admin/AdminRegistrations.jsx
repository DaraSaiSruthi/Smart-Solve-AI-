import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Check, X, Wrench, Zap, Thermometer, Hammer, PenTool } from 'lucide-react';

const AdminRegistrations = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    const fetchRegistrations = () => {
        api.get('/admin/registrations')
            .then(res => res.json())
            .then(data => { setRequests(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => { fetchRegistrations(); }, []);

    const getIcon = (name) => {
        const lower = name?.toLowerCase() || '';
        if (lower.includes('plumb')) return <Wrench size={14} />;
        if (lower.includes('electr')) return <Zap size={14} />;
        if (lower.includes('hvac') || lower.includes('heat')) return <Thermometer size={14} />;
        if (lower.includes('carp')) return <Hammer size={14} />;
        return <PenTool size={14} />;
    };

    const handleApprove = async (userId, name) => {
        setProcessing(userId);
        try {
            const res = await api.post(`/admin/registrations/${userId}/approve`);
            if (res.ok) {
                setRequests(prev => prev.filter(r => r.id !== userId));
            } else {
                alert('Failed to approve expert.');
            }
        } catch {
            alert('Could not connect to server.');
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (userId) => {
        setProcessing(userId);
        try {
            const res = await api.post(`/admin/registrations/${userId}/reject`);
            if (res.ok) {
                setRequests(prev => prev.filter(r => r.id !== userId));
            } else {
                alert('Failed to reject expert.');
            }
        } catch {
            alert('Could not connect to server.');
        } finally {
            setProcessing(null);
        }
    };

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading registrations...</div>;

    return (
        <div>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '8px' }}>Expert Registration Requests</h1>
                <p style={{ color: 'var(--text-secondary)' }}>{requests.length} experts awaiting approval</p>
            </div>

            {requests.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    No pending expert registrations.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {requests.map((request) => (
                        <div key={request.id} className="card" style={{
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between', padding: '24px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1 }}>
                                <div style={{
                                    width: '48px', height: '48px', borderRadius: '50%',
                                    backgroundColor: '#eff6ff', color: 'var(--primary-blue)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.25rem', fontWeight: 'bold'
                                }}>
                                    {request.name.charAt(0)}
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{request.name}</h3>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{request.email}</p>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                                        <strong>Type:</strong> {request.expert_type || 'N/A'} &bull; <strong>Experience:</strong> {request.experience || 'N/A'}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                            {getIcon(request.name)}
                                            Expert Applicant
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                                            {new Date(request.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <button
                                    onClick={() => handleReject(request.id)}
                                    disabled={processing === request.id}
                                    style={{
                                        padding: '10px 20px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)',
                                        backgroundColor: 'white', color: 'var(--text-primary)',
                                        fontSize: '0.9rem', fontWeight: '600',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        cursor: 'pointer', opacity: processing === request.id ? 0.7 : 1
                                    }}
                                >
                                    <X size={16} /> Reject
                                </button>
                                <button
                                    onClick={() => handleApprove(request.id, request.name)}
                                    disabled={processing === request.id}
                                    style={{
                                        padding: '10px 20px', borderRadius: '8px',
                                        border: 'none', backgroundColor: '#2563eb',
                                        color: 'white', fontSize: '0.9rem', fontWeight: '600',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        cursor: 'pointer', opacity: processing === request.id ? 0.7 : 1
                                    }}
                                >
                                    <Check size={16} /> Approve
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminRegistrations;
