import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { UploadCloud, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const UploadProblem = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null); // { risk_level, id }
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) {
            setError('Please enter a problem title.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            let imageBase64 = undefined;
            let imageMimeType = undefined;

            if (files.length > 0) {
                const dataUrl = await toBase64(files[0]);
                const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
                if (matches && matches.length === 3) {
                    imageMimeType = matches[1];
                    imageBase64 = matches[2];
                }
            }

            const res = await api.post('/diagnoses', { 
                userId: user.id, 
                title, 
                description, 
                imageBase64,
                imageMimeType
            });
            const data = await res.json();
            if (res.ok) {
                setResult(data);
            } else {
                setError(data.message || 'Failed to submit problem.');
            }
        } catch (err) {
            setError('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    const riskColors = {
        High: { bg: '#fef2f2', color: '#dc2626', icon: <AlertCircle size={24} /> },
        Medium: { bg: '#fff7ed', color: '#ea580c', icon: <AlertCircle size={24} /> },
        Low: { bg: '#f0fdf4', color: '#16a34a', icon: <CheckCircle size={24} /> },
    };

    if (result) {
        const riskStyle = riskColors[result.risk_level] || riskColors.Low;
        return (
            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', paddingTop: '40px' }}>
                <div className="card" style={{ padding: '48px', textAlign: 'left' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: '80px', height: '80px', borderRadius: '50%',
                            backgroundColor: riskStyle.bg, color: riskStyle.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 24px', fontSize: '2rem'
                        }}>
                            {riskStyle.icon}
                        </div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '8px' }}>Problem Ticket Submitted!</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                            You have successfully submitted your problem: <strong>{result.title}</strong>
                        </p>
                        <div style={{
                            display: 'inline-block', padding: '12px 32px', borderRadius: '999px',
                            backgroundColor: riskStyle.bg, color: riskStyle.color,
                            fontWeight: '700', fontSize: '1.25rem', marginBottom: '32px'
                        }}>
                            {result.risk_level} Priority
                        </div>
                    </div>

                    {result.ai_response && (
                        <div style={{ 
                            backgroundColor: '#f8fafc', 
                            padding: '24px', 
                            borderRadius: '12px', 
                            marginBottom: '32px',
                            border: '1px solid #e2e8f0'
                        }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#1e40af' }}>
                                ✨ AI Initial Analysis
                            </h3>
                            <div style={{ color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap', fontSize: '0.95rem' }}>
                                {result.ai_response}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button
                            onClick={() => navigate('/user/history')}
                            style={{
                                padding: '12px 24px', borderRadius: '12px',
                                backgroundColor: 'var(--primary-blue)', color: 'white',
                                fontWeight: '600', fontSize: '1rem', cursor: 'pointer'
                            }}
                        >
                            View History
                        </button>
                        <button
                            onClick={() => navigate('/user/experts')}
                            style={{
                                padding: '12px 24px', borderRadius: '12px',
                                backgroundColor: 'white', color: 'var(--text-primary)',
                                border: '1px solid var(--border-color)',
                                fontWeight: '600', fontSize: '1rem', cursor: 'pointer'
                            }}
                        >
                            Find an Expert
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '8px' }}>Upload New Problem</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                Describe your issue and submit a new problem ticket.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="card">
                    {/* Upload Area - Functional */}
                    <div
                        onClick={() => fileInputRef.current.click()}
                        style={{
                            border: '2px dashed var(--border-color)',
                            borderRadius: '16px',
                            padding: '48px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'var(--bg-gray)',
                            marginBottom: '32px',
                            cursor: 'pointer'
                        }}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/svg+xml,image/png,image/jpeg,image/gif"
                            multiple
                            style={{ display: 'none' }}
                            onChange={(e) => setFiles(Array.from(e.target.files))}
                        />
                        <div style={{
                            width: '64px', height: '64px', borderRadius: '50%',
                            backgroundColor: '#eff6ff', color: 'var(--primary-blue)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            marginBottom: '16px'
                        }}>
                            <UploadCloud size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '8px' }}>
                            {files.length > 0 ? `${files.length} file(s) selected` : 'Attach screenshots (optional)'}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {files.length > 0
                                ? files.map(f => f.name).join(', ')
                                : 'Click to upload · SVG, PNG, JPG or GIF'}
                        </p>
                    </div>

                    {/* Title */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                        <label style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                            Problem Title <span style={{ color: 'var(--risk-high)' }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Laptop keeps crashing with blue screen"
                            style={{
                                padding: '14px 16px', borderRadius: '12px',
                                border: '1px solid var(--border-color)',
                                fontSize: '1rem', outline: 'none', color: 'var(--text-primary)'
                            }}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
                        <label style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Problem Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe what happened, when it started, what you've already tried..."
                            rows={6}
                            style={{
                                width: '100%', padding: '16px', borderRadius: '12px',
                                border: '1px solid var(--border-color)',
                                fontSize: '1rem', fontFamily: 'inherit',
                                outline: 'none', resize: 'vertical', color: 'var(--text-primary)'
                            }}
                        />
                    </div>

                    {error && (
                        <div style={{
                            padding: '12px 16px', borderRadius: '8px',
                            backgroundColor: '#fef2f2', color: '#dc2626',
                            marginBottom: '16px', fontWeight: '500'
                        }}>
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', padding: '16px', borderRadius: '12px',
                            backgroundColor: loading ? '#93c5fd' : '#1e40af',
                            color: 'white', fontSize: '1.125rem', fontWeight: '600',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            gap: '12px', cursor: loading ? 'not-allowed' : 'pointer',
                            boxShadow: '0 4px 6px -1px rgba(30, 64, 175, 0.2)'
                        }}
                    >
                        <FileText size={24} />
                        {loading ? 'Submitting...' : 'Submit Problem'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UploadProblem;
