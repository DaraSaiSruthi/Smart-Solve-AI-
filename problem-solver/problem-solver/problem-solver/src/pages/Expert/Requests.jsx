import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Clock, CheckCircle, XCircle, MessageCircle, Maximize2 } from 'lucide-react';
import ChatModal from '../../components/Common/ChatModal';

const Requests = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [activeChatDiagnosisId, setActiveChatDiagnosisId] = useState(null);
    const [zoomedImage, setZoomedImage] = useState(null);

    const fetchRequests = () => {
        if (user?.email) {
            api.get(`/expert/dashboard/${user.email}`)
                .then(res => res.json())
                .then(data => {
                    setRequests(data?.requests || []);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    };

    useEffect(() => { fetchRequests(); }, [user]);

    const handleAction = async (requestId, status) => {
        setUpdating(requestId);
        try {
            const res = await api.patch(`/expert-requests/${requestId}`, { status });
            if (res.ok) {
                setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status } : r));
            }
        } catch (err) {
            alert('Failed to update request.');
        } finally {
            setUpdating(null);
        }
    };

    const priorityColorMap = {
        'High': { bg: '#fef2f2', color: 'var(--risk-high)' },
        'Medium': { bg: '#fff7ed', color: 'var(--risk-medium)' },
        'Low': { bg: '#f0f9ff', color: 'var(--risk-low)' }
    };

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading requests...</div>;

    const pending = requests.filter(r => r.status === 'Pending');
    const handled = requests.filter(r => r.status !== 'Pending');

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '8px' }}>Incoming Requests</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{pending.length} pending requests</p>

            {pending.length === 0 && handled.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    No requests yet.
                </div>
            )}

            {pending.length > 0 && (
                <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '16px' }}>Pending</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
                        {pending.map((req) => {
                            const priorityFormat = priorityColorMap[req.diagnosis?.risk_level] || priorityColorMap['Medium'];
                            return (
                                <div key={req.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{
                                                width: '40px', height: '40px', borderRadius: '50%',
                                                backgroundColor: '#e0e7ff', color: 'var(--primary-blue)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: 'bold', fontSize: '1rem'
                                            }}>
                                                {req.diagnosis?.user?.name?.charAt(0) || '?'}
                                            </div>
                                            <div>
                                                <h3 style={{ fontWeight: '600' }}>{req.diagnosis?.user?.name || 'Unknown User'}</h3>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                    <Clock size={14} />
                                                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="badge" style={{ backgroundColor: priorityFormat.bg, color: priorityFormat.color }}>
                                            {req.diagnosis?.risk_level || 'Medium'} Priority
                                        </span>
                                    </div>

                                    <div>
                                        <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '8px' }}>
                                            {req.diagnosis?.title || 'Unknown Issue'}
                                        </h4>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.5' }}>
                                            {req.diagnosis?.description || 'User is reporting this issue. Click to view detailed diagnostics.'}
                                        </p>
                                    </div>
                                    
                                    {req.diagnosis?.images && req.diagnosis.images.length > 0 && (
                                        <div style={{ marginTop: '8px', position: 'relative', display: 'inline-block' }}>
                                            <img 
                                                src={`http://localhost:5001${req.diagnosis.images[0].image_path}`} 
                                                alt="User attachment"
                                                style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px', cursor: 'zoom-in', border: '1px solid var(--border-color)' }}
                                                onClick={() => setZoomedImage(`http://localhost:5001${req.diagnosis.images[0].image_path}`)}
                                            />
                                            <div style={{ position: 'absolute', bottom: '4px', right: '4px', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px', borderRadius: '4px', display: 'flex' }}>
                                                <Maximize2 size={12} />
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
                                        <button
                                            onClick={() => handleAction(req.id, 'Approved')}
                                            disabled={updating === req.id}
                                            style={{
                                                flex: 1, padding: '10px', borderRadius: '8px',
                                                backgroundColor: 'var(--primary-blue)', color: 'white',
                                                fontWeight: '600', fontSize: '0.875rem',
                                                cursor: 'pointer', display: 'flex', alignItems: 'center',
                                                justifyContent: 'center', gap: '6px',
                                                opacity: updating === req.id ? 0.7 : 1
                                            }}
                                        >
                                            <CheckCircle size={16} />
                                            {updating === req.id ? '...' : 'Accept'}
                                        </button>
                                        <button
                                            onClick={() => handleAction(req.id, 'Rejected')}
                                            disabled={updating === req.id}
                                            style={{
                                                padding: '10px 16px', borderRadius: '8px',
                                                backgroundColor: 'white', color: 'var(--risk-high)',
                                                fontWeight: '600', fontSize: '0.875rem',
                                                border: '1px solid #fecaca', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '6px'
                                            }}
                                        >
                                            <XCircle size={16} />
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {handled.length > 0 && (
                <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '16px', color: 'var(--text-secondary)' }}>Handled</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {handled.map((req) => (
                            <div key={req.id} className="card" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    {req.diagnosis?.images && req.diagnosis.images.length > 0 && (
                                        <div style={{ position: 'relative', display: 'inline-block' }}>
                                            <img 
                                                src={`http://localhost:5001${req.diagnosis.images[0].image_path}`} 
                                                alt="User attachment"
                                                style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px', cursor: 'zoom-in', border: '1px solid var(--border-color)' }}
                                                onClick={() => setZoomedImage(`http://localhost:5001${req.diagnosis.images[0].image_path}`)}
                                            />
                                            <div style={{ position: 'absolute', bottom: '4px', right: '4px', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '2px', borderRadius: '4px', display: 'flex' }}>
                                                <Maximize2 size={10} />
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <h4 style={{ fontWeight: '600' }}>{req.diagnosis?.title || 'Unknown Issue'}</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{req.diagnosis?.user?.name}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <span className="badge" style={{
                                        backgroundColor: req.status === 'Resolved' ? '#dcfce7' : req.status === 'Approved' ? '#f0fdf4' : '#fef2f2',
                                        color: req.status === 'Resolved' ? '#166534' : req.status === 'Approved' ? 'var(--status-active)' : 'var(--risk-high)'
                                    }}>
                                        {req.status}
                                    </span>
                                    {req.status === 'Approved' && (
                                        <button
                                            onClick={() => handleAction(req.id, 'Resolved')}
                                            disabled={updating === req.id}
                                            style={{
                                                padding: '8px 16px', borderRadius: '8px', border: '1px solid #166534',
                                                backgroundColor: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px',
                                                cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem'
                                            }}
                                        >
                                            <CheckCircle size={16} /> {updating === req.id ? '...' : 'Resolve'}
                                        </button>
                                    )}
                                    {(req.status === 'Approved' || req.status === 'Resolved') && (
                                        <button
                                            onClick={() => setActiveChatDiagnosisId(req.diagnosisId)}
                                            style={{
                                                padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--primary-blue)',
                                                backgroundColor: 'white', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '6px',
                                                cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem'
                                            }}
                                        >
                                            <MessageCircle size={16} /> {req.status === 'Resolved' ? 'View Chat' : 'Reply'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeChatDiagnosisId && (
                <ChatModal
                    diagnosisId={activeChatDiagnosisId}
                    onClose={() => setActiveChatDiagnosisId(null)}
                    currentUserRole={user.role}
                />
            )}

            {zoomedImage && (
                <div onClick={() => setZoomedImage(null)} style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.85)', zIndex: 9999,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out'
                }}>
                    <img src={zoomedImage} alt="Zoomed" style={{ maxWidth: '90%', maxHeight: '90%', borderRadius: '8px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }} />
                </div>
            )}
        </div>
    );
};

export default Requests;
