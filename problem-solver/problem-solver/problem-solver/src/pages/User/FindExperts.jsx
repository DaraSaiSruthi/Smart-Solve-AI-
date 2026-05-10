import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Star, MapPin, Briefcase, MessageSquare, CheckCircle } from 'lucide-react';

const FindExperts = () => {
    const { user } = useAuth();
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [diagnoses, setDiagnoses] = useState([]);
    const [selectedDiagnosis, setSelectedDiagnosis] = useState('');
    const [requesting, setRequesting] = useState(null); // expertId being requested
    const [requested, setRequested] = useState({}); // { expertId: true }
    const [showModal, setShowModal] = useState(null); // expertId for modal

    useEffect(() => {
        api.get('/experts')
            .then(res => res.json())
            .then(data => { setExperts(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));

        if (user?.id) {
            api.get(`/user/diagnoses/${user.id}`)
                .then(res => res.json())
                .then(data => setDiagnoses(Array.isArray(data) ? data : []));
        }
    }, [user]);

    const handleRequest = async (expertId) => {
        if (!selectedDiagnosis) {
            alert('Please select a diagnosis to request help for.');
            return;
        }
        setRequesting(expertId);
        try {
            const res = await api.post('/expert-requests', { expertId, diagnosisId: parseInt(selectedDiagnosis), userId: user.id });
            const data = await res.json();
            if (res.ok) {
                setRequested(prev => ({ ...prev, [expertId]: true }));
                setShowModal(null);
            } else {
                alert(data.message || 'Failed to send request.');
            }
        } catch {
            alert('Could not connect to server.');
        } finally {
            setRequesting(null);
        }
    };

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading experts...</div>;

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '8px' }}>Find Experts</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{experts.length} verified experts available</p>

            {/* Diagnosis Selector */}
            {diagnoses.length > 0 && (
                <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <label style={{ fontWeight: '600', color: 'var(--primary-blue)', whiteSpace: 'nowrap' }}>Request for:</label>
                    <select
                        value={selectedDiagnosis}
                        onChange={(e) => setSelectedDiagnosis(e.target.value)}
                        style={{
                            flex: 1, padding: '10px 14px', borderRadius: '8px',
                            border: '1px solid #bfdbfe', fontSize: '0.95rem', outline: 'none'
                        }}
                    >
                        <option value="">-- Select a diagnosis --</option>
                        {diagnoses.map(d => (
                            <option key={d.id} value={d.id}>{d.title} ({d.risk_level} Risk)</option>
                        ))}
                    </select>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {experts.map((expert) => (
                    <div key={expert.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ position: 'relative' }}>
                                    <div style={{
                                        width: '64px', height: '64px', borderRadius: '50%',
                                        backgroundColor: '#eff6ff', color: 'var(--primary-blue)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1.5rem', fontWeight: 'bold'
                                    }}>
                                        {expert.name.charAt(0)}
                                    </div>
                                    <div style={{
                                        position: 'absolute', bottom: '2px', right: '2px',
                                        width: '14px', height: '14px', borderRadius: '50%',
                                        backgroundColor: expert.availability ? 'var(--status-active)' : 'var(--text-light)',
                                        border: '2px solid white'
                                    }} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{expert.name}</h3>
                                    <p style={{ color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: '500' }}>{expert.type} - {expert.experience}</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>Skills: {expert.skill_area}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                                        <Star size={16} fill="#eab308" color="#eab308" />
                                        <span style={{ fontWeight: '600' }}>{expert.rating.toFixed(1)}</span>
                                        <span style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>({expert.sessions} sessions)</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                <Briefcase size={16} />
                                <span>{expert.sessions} Sessions Completed</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                <MapPin size={16} />
                                <span>{expert.availability ? 'Available Now' : 'Currently Unavailable'}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                            {requested[expert.id] ? (
                                <div style={{
                                    flex: 1, padding: '10px', borderRadius: '8px',
                                    backgroundColor: '#f0fdf4', color: 'var(--status-active)',
                                    fontWeight: '600', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', gap: '8px', fontSize: '0.875rem'
                                }}>
                                    <CheckCircle size={18} /> Request Sent!
                                </div>
                            ) : (
                                <button
                                    onClick={() => {
                                        if (!selectedDiagnosis) {
                                            alert('Please select a diagnosis above first.');
                                            return;
                                        }
                                        handleRequest(expert.id);
                                    }}
                                    disabled={requesting === expert.id || !expert.availability}
                                    style={{
                                        flex: 1, padding: '10px', borderRadius: '8px',
                                        backgroundColor: expert.availability ? 'var(--primary-blue)' : '#e5e7eb',
                                        color: expert.availability ? 'white' : 'var(--text-light)',
                                        fontWeight: '600', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', gap: '8px', fontSize: '0.875rem',
                                        cursor: expert.availability ? 'pointer' : 'not-allowed',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseEnter={(e) => { if (expert.availability) e.currentTarget.style.backgroundColor = 'var(--primary-blue-hover)'; }}
                                    onMouseLeave={(e) => { if (expert.availability) e.currentTarget.style.backgroundColor = 'var(--primary-blue)'; }}
                                >
                                    <MessageSquare size={18} />
                                    {requesting === expert.id ? 'Sending...' : 'Request Expert'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {experts.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                        No experts found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default FindExperts;
