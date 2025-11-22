import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../store/playerStore';

export const MobileControls = () => {
    const hasJetpack = usePlayerStore((state) => state.hasJetpack);
    // Helper to simulate key events
    const simulateKey = (key: string, type: 'keydown' | 'keyup') => {
        const event = new KeyboardEvent(type, {
            key: key,
            code: key === ' ' ? 'Space' : key === 'Shift' ? 'ShiftLeft' : `Key${key.toUpperCase()}`,
            bubbles: true
        });
        window.dispatchEvent(event);
    };

    const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

    const ControlButton = ({ label, keyName, style, toggle = false, onPressStart, onPressEnd }: {
        label: string | React.ReactNode,
        keyName: string,
        style?: React.CSSProperties,
        toggle?: boolean,
        onPressStart?: () => void,
        onPressEnd?: () => void
    }) => {
        const isActive = activeKeys.has(keyName);

        const handlePress = (e: React.PointerEvent) => {
            e.preventDefault();
            (e.target as HTMLElement).setPointerCapture(e.pointerId);

            if (onPressStart) onPressStart();

            if (toggle) {
                if (isActive) {
                    simulateKey(keyName, 'keyup');
                    setActiveKeys(prev => {
                        const next = new Set(prev);
                        next.delete(keyName);
                        return next;
                    });
                } else {
                    simulateKey(keyName, 'keydown');
                    setActiveKeys(prev => {
                        const next = new Set(prev);
                        next.add(keyName);
                        return next;
                    });
                }
            } else {
                simulateKey(keyName, 'keydown');
                setActiveKeys(prev => {
                    const next = new Set(prev);
                    next.add(keyName);
                    return next;
                });
            }
        };

        const handleRelease = (e: React.PointerEvent) => {
            e.preventDefault();
            (e.target as HTMLElement).releasePointerCapture(e.pointerId);

            if (onPressEnd) onPressEnd();

            if (!toggle) {
                simulateKey(keyName, 'keyup');
                setActiveKeys(prev => {
                    const next = new Set(prev);
                    next.delete(keyName);
                    return next;
                });
            }
        };

        return (
            <button
                onPointerDown={handlePress}
                onPointerUp={handleRelease}
                onPointerLeave={handleRelease}
                style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '15px', // More squarish for D-pad
                    background: isActive ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    backdropFilter: 'blur(5px)',
                    touchAction: 'none',
                    userSelect: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: isActive ? '0 0 15px rgba(255, 255, 255, 0.5)' : 'none',
                    transition: 'all 0.1s',
                    ...style
                }}
            >
                {label}
            </button>
        );
    };

    // Only show on touch devices (simple check)
    const [isTouch, setIsTouch] = useState(false);
    useEffect(() => {
        setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
    }, []);

    if (!isTouch) return null;

    return (
        <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            height: '180px',
            pointerEvents: 'none',
            zIndex: 200,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end'
        }}>
            {/* D-Pad (Left) */}
            <div style={{
                position: 'relative',
                width: '180px',
                height: '180px',
                pointerEvents: 'auto',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '50%',
                backdropFilter: 'blur(2px)'
            }}>
                <ControlButton label="▲" keyName="w" style={{ position: 'absolute', top: '10px', left: '60px' }} />
                <ControlButton label="▼" keyName="s" style={{ position: 'absolute', bottom: '10px', left: '60px' }} />
                <ControlButton label="◀" keyName="a" style={{ position: 'absolute', top: '60px', left: '10px' }} />
                <ControlButton label="▶" keyName="d" style={{ position: 'absolute', top: '60px', right: '10px' }} />
            </div>

            {/* Actions (Right) */}
            <div style={{ position: 'relative', width: '160px', height: '160px', pointerEvents: 'auto' }}>
                <ControlButton
                    label="JUMP"
                    keyName=" "
                    style={{
                        position: 'absolute',
                        bottom: '10px',
                        right: '10px',
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        fontSize: '1rem',
                        background: 'rgba(0, 255, 0, 0.2)',
                        border: '2px solid rgba(0, 255, 0, 0.5)'
                    }}
                />
                <ControlButton
                    label={activeKeys.has('Shift') ? "RUNNING" : "RUN"}
                    keyName="Shift"
                    toggle={true}
                    style={{
                        position: 'absolute',
                        bottom: '100px',
                        right: '10px',
                        width: '70px',
                        height: '50px',
                        borderRadius: '25px',
                        fontSize: '0.8rem',
                        background: activeKeys.has('Shift') ? 'rgba(255, 165, 0, 0.6)' : 'rgba(255, 165, 0, 0.2)',
                        border: '2px solid rgba(255, 165, 0, 0.5)'
                    }}
                />
                {/* Fly Button */}
                {hasJetpack && (
                    <ControlButton
                        label="FLY"
                        keyName="z"
                        onPressStart={() => usePlayerStore.getState().setPressingFly(true)}
                        onPressEnd={() => usePlayerStore.getState().setPressingFly(false)}
                        style={{
                            position: 'absolute',
                            bottom: '10px',
                            right: '100px',
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            fontSize: '0.8rem',
                            background: 'rgba(0, 100, 255, 0.3)',
                            border: '2px solid rgba(0, 100, 255, 0.6)'
                        }}
                    />
                )}

                <ControlButton
                    label="E"
                    keyName="e"
                    style={{
                        position: 'absolute',
                        bottom: '100px',
                        right: '100px', // Moved up
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%',
                        fontSize: '1rem',
                        background: 'rgba(255, 255, 0, 0.2)',
                        border: '2px solid rgba(255, 255, 0, 0.5)'
                    }}
                />
            </div>
        </div>
    );
};
