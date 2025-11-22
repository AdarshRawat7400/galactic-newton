import { useEffect, useRef, useState } from 'react';
import { playerPositionRef } from '../../store/playerRef';

export const Minimap = () => {
    const dotRef = useRef<HTMLDivElement>(null);
    const mapSize = 250; // World units (from Town.tsx)
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        let animationFrameId: number;

        const updateMinimap = () => {
            if (dotRef.current) {
                const x = playerPositionRef.x;
                const z = playerPositionRef.z;

                // Map world coordinates (-125 to 125) to percentage (0 to 100)
                // x: -125 -> 0%, 125 -> 100%
                // z: -125 -> 0%, 125 -> 100%

                const left = ((x + mapSize / 2) / mapSize) * 100;
                const top = ((z + mapSize / 2) / mapSize) * 100;

                // Clamp to 0-100 to keep dot inside
                const clampedLeft = Math.max(0, Math.min(100, left));
                const clampedTop = Math.max(0, Math.min(100, top));

                dotRef.current.style.left = `${clampedLeft}%`;
                dotRef.current.style.top = `${clampedTop}%`;
            }
            animationFrameId = requestAnimationFrame(updateMinimap);
        };

        updateMinimap();

        return () => cancelAnimationFrame(animationFrameId);
    }, []);

    return (
        <div style={{
            position: 'absolute',
            top: isMobile ? '80px' : '20px', // Move down on mobile to avoid clock
            left: '20px',
            width: isMobile ? '100px' : '150px',
            height: isMobile ? '100px' : '150px',
            background: 'rgba(0, 0, 0, 0.5)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '50%', // Circular map
            overflow: 'hidden',
            zIndex: 100,
            backdropFilter: 'blur(5px)',
        }}>
            {/* Grid Lines */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: 0,
                width: '100%',
                height: '1px',
                background: 'rgba(255, 255, 255, 0.1)'
            }} />
            <div style={{
                position: 'absolute',
                left: '50%',
                top: 0,
                width: '1px',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.1)'
            }} />

            {/* Player Dot */}
            <div
                ref={dotRef}
                style={{
                    position: 'absolute',
                    width: '8px',
                    height: '8px',
                    background: '#00ff00',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 0 5px #00ff00'
                }}
            />

            {/* Compass N Label */}
            <div style={{
                position: 'absolute',
                top: '5px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.8rem',
                fontWeight: 'bold'
            }}>N</div>
        </div>
    );
};
