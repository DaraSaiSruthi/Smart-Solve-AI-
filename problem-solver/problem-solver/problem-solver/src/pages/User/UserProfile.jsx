import { useAuth } from '../../context/AuthContext';
import { Edit2, Mail, User, Shield } from 'lucide-react';

const UserProfile = () => {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
            <div className="card" style={{ position: 'relative', overflow: 'visible', marginTop: '40px' }}>

                {/* Avatar positioned halfway out */}
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-blue)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2.5rem',
                        fontWeight: 'bold',
                        border: '4px solid white',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}>
                        {user.avatar || user.name.charAt(0)}
                    </div>
                    <button style={{
                        position: 'absolute',
                        bottom: '0',
                        right: '-10px',
                        backgroundColor: 'white',
                        padding: '8px',
                        borderRadius: '50%',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Edit2 size={16} />
                    </button>
                </div>

                <div style={{ marginTop: '50px', textAlign: 'center', marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{user.name}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Problem Solver {user.role === 'user' ? 'Member' : 'Expert'}</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Full Name</label>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            backgroundColor: 'var(--bg-gray)',
                            borderRadius: '12px',
                            border: '1px solid transparent'
                        }}>
                            <User size={20} color="var(--text-light)" />
                            <input
                                type="text"
                                value={user.name}
                                readOnly
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    width: '100%',
                                    outline: 'none',
                                    fontSize: '1rem',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Email Address</label>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            backgroundColor: 'var(--bg-gray)',
                            borderRadius: '12px'
                        }}>
                            <Mail size={20} color="var(--text-light)" />
                            <input
                                type="email"
                                value={user.email}
                                readOnly
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    width: '100%',
                                    outline: 'none',
                                    fontSize: '1rem',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Account Type</label>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            backgroundColor: 'var(--bg-gray)',
                            borderRadius: '12px'
                        }}>
                            <Shield size={20} color="var(--text-light)" />
                            <input
                                type="text"
                                value={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                readOnly
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    width: '100%',
                                    outline: 'none',
                                    fontSize: '1rem',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                    </div>
                </div>

                <button style={{
                    width: '100%',
                    marginTop: '32px',
                    padding: '12px',
                    borderRadius: '12px',
                    backgroundColor: 'white',
                    border: '1px solid var(--border-color)',
                    fontWeight: '600',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-gray)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                    Edit Profile
                </button>
            </div>
        </div>
    );
};

export default UserProfile;
