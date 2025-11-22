import { useState, useEffect } from 'react';

export const ControlsHelp = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    if (isMobile) return null;

    return (
        <>
            {/* Gear Button */}
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'absolute',
                    top: '20px',
                    right: '140px', // To the left of Respawn button (which is at right: 20px)
                    background: 'rgba(0, 0, 0, 0.6)',
                    color: 'white',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontSize: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 100,
                    backdropFilter: 'blur(5px)',
                }}
                title="Controls"
            >
                ⚙️
            </button>

            {/* Modal Overlay */}
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0, 0, 0, 0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(5px)',
                }}>
                    <div style={{
                        background: '#1a1a1a',
                        padding: '30px',
                        borderRadius: '15px',
                        border: '2px solid #333',
                        color: 'white',
                        maxWidth: '400px',
                        width: '90%',
                        position: 'relative',
                        boxShadow: '0 0 20px rgba(0,0,0,0.5)'
                    }}>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                background: 'transparent',
                                border: 'none',
                                color: '#888',
                                fontSize: '1.5rem',
                                cursor: 'pointer'
                            }}
                        >
                            ×
                        </button>

                        <h2 style={{ marginTop: 0, marginBottom: '20px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
                            Controls
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div style={{ color: '#aaa' }}>Move</div>
                            <div style={{ fontWeight: 'bold' }}>W A S D</div>

                            <div style={{ color: '#aaa' }}>Sprint</div>
                            <div style={{ fontWeight: 'bold' }}>Shift</div>

                            <div style={{ color: '#aaa' }}>Jump</div>
                            <div style={{ fontWeight: 'bold' }}>Space</div>

                            <div style={{ color: '#aaa' }}>Interact</div>
                            <div style={{ fontWeight: 'bold' }}>E</div>

                            <div style={{ color: '#aaa' }}>Camera</div>
                            <div style={{ fontWeight: 'bold' }}>Mouse</div>

                            <div style={{ color: '#aaa' }}>Jetpack</div>
                            <div style={{ fontWeight: 'bold' }}>Z</div>
                        </div>

                        <div style={{ marginTop: '20px', paddingTop: '10px', borderTop: '1px solid #333', fontSize: '0.9rem', color: '#666' }}>
                            <p>Tip: Click inside the game to lock cursor.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
