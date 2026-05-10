import { useAuth } from '../../context/AuthContext';
import { LogOut, Bell } from 'lucide-react';

const Header = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <header style={{
            height: 'var(--header-height)',
            backgroundColor: 'var(--bg-white)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px'
        }}>
            {/* Left side (Breadcrumb or Title could go here, keeping empty/minimal for now) */}
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                {/* Could show current page title if we had it in context/props */}
                Overview
            </div>

            {/* Right side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                {/* Availability Switch for Expert/Admin */}
                {(user.role === 'expert' || user.role === 'admin') && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        
                        
                    </div>
                )}

              

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                            {user.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                            {user.role}
                        </div>
                    </div>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#bfdbfe',
                        color: 'var(--primary-blue)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '600',
                        fontSize: '1rem'
                    }}>
                        {user.avatar || user.name.charAt(0)}
                    </div>
                </div>

                <button
                    onClick={logout}
                    style={{
                        color: 'var(--text-light)',
                        background: 'none',
                        padding: '8px',
                        borderRadius: '8px',
                        transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--risk-high)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-light)'; }}
                >
                    <LogOut size={20} />
                </button>
            </div>
        </header>
    );
};

export default Header;
