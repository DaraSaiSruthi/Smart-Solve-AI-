import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { FileText, Calendar, ChevronRight, Clock, MessageCircle, Star } from 'lucide-react';
import ChatModal from '../../components/Common/ChatModal';

const DiagnosisHistory = () => {
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeChatDiagnosisId, setActiveChatDiagnosisId] = useState(null);
    const [ratingModal, setRatingModal] = useState(null);
    const [ratingValue, setRatingValue] = useState(5);
    const [submittingRating, setSubmittingRating] = useState(false);

    const submitRating = async () => {
        if (!ratingModal) return;
        setSubmittingRating(true);
        try {
            const res = await api.post(`/expert/${ratingModal.expertId}/rate`, { rating: ratingValue });
            if (res.ok) {
                alert('Rating submitted successfully!');
                setRatingModal(null);
                setRatingValue(5);
            } else {
                alert('Failed to submit rating.');
            }
        } catch (err) {
            alert('Error submitting rating.');
        } finally {
            setSubmittingRating(false);
        }
    };

    useEffect(() => {
        if (user?.id) {
            api.get(`/user/diagnoses/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    setHistory(Array.isArray(data) ? data : []);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [user]);

    if (loading) return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading history...</div>;

    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '8px' }}>Diagnosis History</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{history.length} total diagnoses</p>

            {history.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                    <FileText size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                    <p style={{ fontSize: '1.125rem' }}>No diagnoses yet. Upload your first problem!</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {history.map((item) => (
                        <div key={item.id} className="card" style={{
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between', padding: '24px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <div style={{
                                    width: '56px', height: '56px', borderRadius: '16px',
                                    backgroundColor: 'var(--bg-gray)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <FileText size={28} />
                                </div>

                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '8px' }}>{item.title}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Calendar size={16} />
                                            <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Clock size={16} />
                                            <span>{item.status}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                                <span className="badge" style={{
                                    backgroundColor:
                                        item.risk_level === 'High' ? '#fef2f2' :
                                            item.risk_level === 'Medium' ? '#fff7ed' : '#f0f9ff',
                                    color:
                                        item.risk_level === 'High' ? 'var(--risk-high)' :
                                            item.risk_level === 'Medium' ? 'var(--risk-medium)' : 'var(--risk-low)',
                                    padding: '6px 16px', fontSize: '0.9rem'
                                }}>
                                    {item.risk_level} Risk
                                </span>

                                {item.status === 'Resolved' ? (
                                    <>
                                        <div style={{
                                            padding: '8px 16px', borderRadius: '8px',
                                            backgroundColor: '#dcfce7', color: '#166534',
                                            fontWeight: '600', fontSize: '0.875rem',
                                            display: 'flex', alignItems: 'center', gap: '6px'
                                        }}>
                                            Resolved
                                        </div>
                                        <button
                                            onClick={() => setActiveChatDiagnosisId(item.id)}
                                            style={{
                                                padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--primary-blue)',
                                                backgroundColor: 'white', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '6px',
                                                cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem'
                                            }}
                                        >
                                            <MessageCircle size={16} /> View Chat
                                        </button>
                                        {item.expert_requests && item.expert_requests.length > 0 && (
                                            <button
                                                onClick={() => setRatingModal({ expertId: item.expert_requests[0].expertId, diagnosisId: item.id })}
                                                style={{
                                                    padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--primary-blue)',
                                                    backgroundColor: 'white', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '6px',
                                                    cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem'
                                                }}
                                            >
                                                <Star size={16} /> Rate Expert
                                            </button>
                                        )}
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setActiveChatDiagnosisId(item.id)}
                                        style={{
                                            padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--primary-blue)',
                                            backgroundColor: 'white', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '6px',
                                            cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem'
                                        }}
                                    >
                                        <MessageCircle size={16} /> {item.status === 'In Progress' ? 'Chat' : 'View AI Steps'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeChatDiagnosisId && (
                <ChatModal
                    diagnosisId={activeChatDiagnosisId}
                    onClose={() => setActiveChatDiagnosisId(null)}
                    currentUserRole={user.role}
                />
            )}

            {ratingModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="card" style={{ padding: '32px', width: '100%', maxWidth: '400px' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '16px' }}>Rate Expert</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                            Please rate your experience with the expert for this diagnosis.
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '32px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    size={32}
                                    fill={ratingValue >= star ? "#eab308" : "none"}
                                    color={ratingValue >= star ? "#eab308" : "var(--border-color)"}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => setRatingValue(star)}
                                />
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => setRatingModal(null)}
                                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitRating}
                                disabled={submittingRating}
                                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--primary-blue)', color: 'white', cursor: 'pointer', fontWeight: '500' }}
                            >
                                {submittingRating ? 'Submitting...' : 'Submit'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiagnosisHistory;
