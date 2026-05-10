import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import { X, Send } from 'lucide-react';

const ChatModal = ({ diagnosisId, onClose, currentUserRole }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const fetchMessages = () => {
        api.get(`/diagnoses/${diagnosisId}/messages`)
            .then(res => res.json())
            .then(data => {
                setMessages(Array.isArray(data) ? data : []);
                setLoading(false);
                scrollToBottom();
            })
            .catch(err => {
                console.error("Failed to fetch messages", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchMessages();
        // Optional: Polling every 5 seconds for new messages
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [diagnosisId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const text = newMessage;
        setNewMessage(''); // optimistically clear

        try {
            const res = await api.post(`/diagnoses/${diagnosisId}/messages`, { text });
            if (res.ok) {
                fetchMessages();
            } else {
                alert('Failed to send message');
            }
        } catch (error) {
            alert('Error sending message');
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div style={{
                backgroundColor: 'white', borderRadius: '16px', width: '90%', maxWidth: '600px',
                height: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px', borderBottom: '1px solid var(--border-color)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Diagnosis Chat</h3>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)'
                    }}>
                        <X size={24} />
                    </button>
                </div>

                {/* Messages Area */}
                <div style={{
                    flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px',
                    backgroundColor: 'var(--bg-gray)'
                }}>
                    {loading && <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading messages...</div>}
                    {!loading && messages.length === 0 && (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px' }}>
                            No messages yet. Start the conversation!
                        </div>
                    )}

                    {messages.map((msg) => {
                        const isMine = msg.senderRole === currentUserRole;
                        return (
                            <div key={msg.id} style={{
                                alignSelf: isMine ? 'flex-end' : 'flex-start',
                                maxWidth: '75%', display: 'flex', flexDirection: 'column'
                            }}>
                                <span style={{
                                    fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px',
                                    alignSelf: isMine ? 'flex-end' : 'flex-start'
                                }}>
                                    {msg.senderName} ({msg.senderRole})
                                </span>
                                <div style={{
                                    padding: '12px 16px',
                                    backgroundColor: isMine ? 'var(--primary-blue)' : 'white',
                                    color: isMine ? 'white' : 'var(--text-primary)',
                                    borderRadius: '12px',
                                    borderBottomRightRadius: isMine ? '4px' : '12px',
                                    borderBottomLeftRadius: !isMine ? '4px' : '12px',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                    wordBreak: 'break-word',
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSend} style={{
                    padding: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px'
                }}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        style={{
                            flex: 1, padding: '12px 16px', borderRadius: '24px',
                            border: '1px solid var(--border-color)', outline: 'none', fontSize: '1rem'
                        }}
                    />
                    <button type="submit" disabled={!newMessage.trim()} style={{
                        width: '48px', height: '48px', borderRadius: '50%',
                        backgroundColor: newMessage.trim() ? 'var(--primary-blue)' : '#e5e7eb',
                        color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: newMessage.trim() ? 'pointer' : 'default', transition: 'background-color 0.2s'
                    }}>
                        <Send size={20} style={{ marginLeft: '2px' }} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatModal;
