import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Upload,
    FileText,
    Search,
    User,
    Inbox,
    UserPlus,
    Users,
    LifeBuoy,
    LogOut,
    Brain
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    const isAdmin = user.role === 'admin';
    // Unified theme: Blue for everyone (same as user and expert)
    const activeColor = 'var(--primary-blue)';
    const activeBg = '#eff6ff'; // Light blue for all
    const activeText = 'var(--primary-blue)';

    const getLinks = (role) => {
        switch (role) {
            case 'user':
                return [
                    { path: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                    { path: '/user/upload', label: 'Upload Problem', icon: Upload },
                    { path: '/user/history', label: 'Diagnosis History', icon: FileText },
                    { path: '/user/experts', label: 'Find Experts', icon: Search },
                    { path: '/user/profile', label: 'My Profile', icon: User },
                ];
            case 'expert':
                return [
                    { path: '/expert/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                    { path: '/expert/requests', label: 'Requests', icon: Inbox },
                    { path: '/expert/profile', label: 'My Profile', icon: User },
                ];
            case 'admin':
                return [
                    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                    { path: '/admin/users', label: 'Manage Users', icon: Users },
                    { path: '/admin/experts', label: 'Manage Experts', icon: Users },
                    { path: '/admin/registrations', label: 'Expert Requests', icon: UserPlus },
                    { path: '/admin/support', label: 'Support Issues', icon: LifeBuoy },
                ];
            default:
                return [];
        }
    };

    const links = getLinks(user.role);

    return (
        <div style={{
            width: 'var(--sidebar-width)',
            backgroundColor: 'var(--bg-white)',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            zIndex: 10
        }}>
            {/* Header */}
            <div style={{ padding: '24px', paddingBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <div style={{
                        backgroundColor: 'var(--primary-blue)',
                        padding: '6px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Brain size={20} color="white" />
                    </div>
                    <h1 style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        lineHeight: 1
                    }}>
                        {isAdmin ? 'Admin Panel' : 'Problem Solver'}
                    </h1>
                </div>
                <p style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    marginLeft: '42px'
                }}>
                    {isAdmin ? 'Problem Solver' : 'Intelligent Solutions'}
                </p>
            </div>

            {/* Menu */}
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 16px' }}>

                {isAdmin && (
                    <div style={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        color: 'var(--text-light)',
                        marginBottom: '12px',
                        paddingLeft: '12px'
                    }}>
                        Management
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                color: isActive ? activeText : 'var(--text-secondary)',
                                backgroundColor: isActive ? activeBg : 'transparent',
                                fontWeight: isActive ? '600' : '500',
                                transition: 'all 0.2s ease'
                            })}
                        >
                            <link.icon size={20} />
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            {/* Footer / Logout */}
            <div style={{ padding: '24px' }}>
                <button
                    onClick={logout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        color: 'var(--text-secondary)',
                        padding: '12px 16px',
                        width: '100%',
                        background: 'none',
                        fontWeight: '500',
                        fontSize: '0.9rem',
                        cursor: 'pointer'
                    }}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
