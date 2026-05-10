import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Star, MessageSquare, MapPin, Briefcase, Mail } from 'lucide-react';
import api from '../../utils/api';

const ExpertProfile = () => {
    const { user } = useAuth();
    const [available, setAvailable] = useState(true);
    const [expertData, setExpertData] = useState(null);

    useEffect(() => {
        if (user?.email) {
            api.get(`/expert/dashboard/${user.email}`)
                .then(res => res.json())
                .then(data => setExpertData(data))
                .catch(err => console.error(err));
        }
    }, [user]);

    if (!user) return null;

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
            <div className="card" style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    backgroundColor: '#eff6ff',
                    color: 'var(--primary-blue)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    marginBottom: '16px'
                }}>
                    {user.avatar || user.name.charAt(0)}
                </div>

                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px' }}>{user.name}</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: '500' }}>{user.expert_type || 'Expert'}</p>

                <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Star size={20} fill="#eab308" color="#eab308" />
                        <span style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                            {expertData?.rating !== undefined ? expertData.rating.toFixed(1) : '0.0'}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>Rating</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MessageSquare size={20} color="var(--primary-blue)" />
                        <span style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                            {expertData?.sessions !== undefined ? expertData.sessions : '0'}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>Sessions</span>
                    </div>
                </div>

                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ padding: '16px', backgroundColor: 'var(--bg-gray)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Mail size={20} color="var(--text-light)" />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email Address</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{user.email}</span>
                        </div>
                    </div>
                    <div style={{ padding: '16px', backgroundColor: 'var(--bg-gray)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Briefcase size={20} color="var(--text-light)" />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Work Experience</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{user.experience || 'Not specified'}</span>
                        </div>
                    </div>
                    <div style={{ padding: '16px', backgroundColor: 'var(--bg-gray)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Star size={20} color="var(--text-light)" />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Specialization</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{user.expert_type || 'General'}</span>
                        </div>
                    </div>
                </div>

                <div style={{ width: '100%', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: '600' }}>Availability Status</span>

                    <button
                        onClick={() => setAvailable(!available)}
                        style={{
                            width: '56px',
                            height: '32px',
                            borderRadius: '999px',
                            backgroundColor: available ? 'var(--status-active)' : 'var(--text-light)',
                            position: 'relative',
                            transition: 'background 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            position: 'absolute',
                            top: '4px',
                            left: available ? '28px' : '4px',
                            transition: 'left 0.2s',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }} />
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ExpertProfile;
