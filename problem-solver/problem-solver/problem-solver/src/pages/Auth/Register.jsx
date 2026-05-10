import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Brain, ArrowRight } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        role: 'user',
        name: '',
        email: '',
        phone: '',
        password: '',
        experience: '',
        expert_type: ''
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (!formData.email.toLowerCase().endsWith('@gmail.com')) {
            alert('Email must be a @gmail.com address');
            return;
        }

        try {
            const response = await fetch('http://localhost:5001/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert('Registration successful! Please login.');
                navigate('/login');
            } else {
                const data = await response.json();
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Could not connect to the server');
        }
    };

    // Shared style for inputs
    const inputStyle = {
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid var(--border-color)',
        fontSize: '1rem',
        outline: 'none'
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-gray)' }}>
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <Brain size={40} color="var(--primary-blue)" />
                    <h2 style={{ marginTop: '16px', fontSize: '1.5rem', fontWeight: 'bold' }}>Create an account</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Join the Problem Solver platform</p>
                </div>

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Role Selection */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)' }}>I am a:</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            style={inputStyle}
                        >
                            <option value="user">User (Looking for help)</option>
                            <option value="expert">Expert (Providing solutions)</option>
                            {/* <option value="admin">Admin</option>  */}
                        </select>
                    </div>

                    {/* Full Name */}
                    <input
                        name="name"
                        type="text"
                        placeholder="Full Name"
                        required
                        style={inputStyle}
                        onChange={handleChange}
                    />

                    {/* Email */}
                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        required
                        style={inputStyle}
                        onChange={handleChange}
                    />

                    {/* Phone Number */}
                    <input
                        name="phone"
                        type="tel"
                        placeholder="Phone Number"
                        required
                        style={inputStyle}
                        onChange={handleChange}
                    />

                    {/* Password */}
                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        required
                        style={inputStyle}
                        onChange={handleChange}
                    />

                    {/* Expert Details */}
                    {formData.role === 'expert' && (
                        <>
                            <input
                                name="experience"
                                type="text"
                                placeholder="Work Experience (e.g., 5 years)"
                                required
                                style={inputStyle}
                                onChange={handleChange}
                            />
                            <input
                                name="expert_type"
                                type="text"
                                placeholder="Specialization (e.g., Plumber, IT Support)"
                                required
                                style={inputStyle}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    <button
                        type="submit"
                        className="flex-center"
                        style={{
                            backgroundColor: 'var(--primary-blue)',
                            color: 'white',
                            padding: '14px',
                            borderRadius: '12px',
                            border: 'none',
                            fontWeight: '600',
                            fontSize: '1rem',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '8px'
                        }}
                    >
                        Create Account <ArrowRight size={20} />
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Already have an account? </span>
                    <Link to="/login" style={{ color: 'var(--primary-blue)', fontWeight: '600', textDecoration: 'none' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;