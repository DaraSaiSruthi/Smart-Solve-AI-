const StatCard = ({ title, value, icon: Icon, color, bg }) => {
    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>{title}</span>
                {Icon && (
                    <div style={{
                        padding: '8px',
                        borderRadius: '8px',
                        backgroundColor: bg || 'var(--bg-gray)',
                        color: color || 'var(--text-primary)'
                    }}>
                        <Icon size={20} />
                    </div>
                )}
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                {value}
            </div>
        </div>
    );
};

export default StatCard;
