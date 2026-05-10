import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Brain, ArrowRight, Shield, Users, Activity } from 'lucide-react';

const Login = () => {
    const [role, setRole] = useState('user');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        console.log("This is called")
        e.preventDefault();

        try {
            // Fetching from the Express server we built
            console.log("in try block")
            const response = await fetch('http://localhost:5001/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, role }),
            });

            const data = await response.json();
            console.log("data", data)

            if (response.ok) {
                // Pass the real data (user and token) from the database to your AuthContext
                const success = login(data);
                if (success) {
                    navigate(`/${role}/dashboard`);
                }
            } else {
                // This alerts "Invalid credentials or role" sent by your backend
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Could not connect to the server. Is your backend running?');
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
            {/* Left Side - Blue Background */}
            <div style={{
                flex: 1,
                background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
                padding: '60px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                position: 'relative'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '12px' }}>
                        <Brain size={32} color="white" />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>SmartSolve AI</span>
                </div>

                <div style={{ maxWidth: '600px', marginTop: '-60px' }}>
                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '24px', lineHeight: 1.1 }}>
                        Intelligent Solutions for Every Problem
                    </h1>
                    <p style={{ fontSize: '1.25rem', opacity: 0.9, lineHeight: 1.6 }}>
                        Upload your problem, get expert diagnosis, and connect with verified experts when you need them.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ padding: '10px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px' }}>
                            <Activity size={24} />
                        </div>
                        <span style={{ fontSize: '1rem', fontWeight: '500' }}>Expert Diagnosis</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ padding: '10px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px' }}>
                            <Users size={24} />
                        </div>
                        <span style={{ fontSize: '1rem', fontWeight: '500' }}>Expert Consultations</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ padding: '10px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px' }}>
                            <Shield size={24} />
                        </div>
                        <span style={{ fontSize: '1rem', fontWeight: '500' }}>Secure & Private</span>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
                <div style={{ width: '100%', maxWidth: '440px', padding: '40px' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '12px', color: '#1f2937' }}>Welcome back</h2>
                    <p style={{ color: '#6b7280', marginBottom: '40px' }}>Sign in to your account to continue</p>

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1f2937' }}>Login as</label>
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '14px',
                                        borderRadius: '12px',
                                        border: '1px solid #e5e7eb',
                                        appearance: 'none',
                                        backgroundColor: 'white',
                                        fontSize: '1rem',
                                        color: '#1f2937',
                                        cursor: 'pointer',
                                        fontWeight: '500',
                                        outline: 'none'
                                    }}
                                >
                                    <option value="user">User</option>
                                    <option value="expert">Expert</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1f2937' }}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                style={{
                                    padding: '14px',
                                    borderRadius: '12px',
                                    border: '1px solid #f3f4f6',
                                    backgroundColor: '#f3f4f6',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    color: '#1f2937'
                                }}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1f2937' }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{
                                    padding: '14px',
                                    borderRadius: '12px',
                                    border: '1px solid #f3f4f6',
                                    backgroundColor: '#f3f4f6',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    color: '#1f2937'
                                }}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            style={{
                                marginTop: '8px',
                                padding: '16px',
                                borderRadius: '12px',
                                background: '#2563eb',
                                color: 'white',
                                fontSize: '1rem',
                                fontWeight: '600',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            Sign In <ArrowRight size={20} />
                        </button>
                    </form>

                    <div style={{ marginTop: '32px', textAlign: 'center' }}>
                        <span style={{ color: '#6b7280' }}>Don't have an account? </span>
                        <Link to="/register" style={{ color: '#2563eb', fontWeight: '600' }}>Create account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
