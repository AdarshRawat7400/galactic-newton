import { useState, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import { useVideoStore } from '../../store/videoStore';

const DEFAULT_PLAYLIST = [
    'kC5PwG8Ebw8',
    '9EIQd2Laacw',
    'KHvfdKyw2I8',
    '3Am7KYWrpHM',
    'PT0zJwwhGPs',
    '41LpO5ThSqU',
    '7qWiLzxkJVU',
    'GzUWBZ6QXMQ'
];

interface VideoBillboardProps {
    position: [number, number, number];
    rotation?: [number, number, number];
    scale?: number;
}

export function VideoBillboard({ position, rotation = [0, 0, 0], scale = 1.5 }: VideoBillboardProps) {
    const { videoId, isMuted, setVideoId, toggleMute } = useVideoStore();
    const [customLink, setCustomLink] = useState('');
    const [showControls, setShowControls] = useState(false);

    // Cycle through playlist randomly on mount if no video set
    useEffect(() => {
        // Only set random video if store is empty (though store has default)
        // We can just rely on store default or set one here.
        // Let's keep the random behavior but update the store.
        const randomId = DEFAULT_PLAYLIST[Math.floor(Math.random() * DEFAULT_PLAYLIST.length)];
        setVideoId(randomId);
    }, [setVideoId]);

    const handleCustomLinkSubmit = () => {
        if (!customLink) return;

        // Extract ID from various YouTube URL formats
        let id = '';
        try {
            if (customLink.includes('youtube.com/watch?v=')) {
                id = customLink.split('v=')[1].split('&')[0];
            } else if (customLink.includes('youtu.be/')) {
                id = customLink.split('youtu.be/')[1].split('?')[0];
            } else if (customLink.includes('youtube.com/embed/')) {
                id = customLink.split('embed/')[1].split('?')[0];
            }

            if (id) {
                setVideoId(id);
                setCustomLink('');
            } else {
                alert('Invalid YouTube Link');
            }
        } catch (e) {
            console.error("Error parsing link", e);
        }
    };

    return (
        <group position={position} rotation={rotation} scale={scale}>
            <RigidBody type="fixed" colliders="hull">
                {/* Left Pillar */}
                <mesh position={[-6, 10, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.8, 1, 20, 12]} />
                    <meshStandardMaterial color="#444" roughness={0.7} />
                </mesh>
                <mesh position={[-6, 0.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[2, 1, 2]} />
                    <meshStandardMaterial color="#222" />
                </mesh>

                {/* Right Pillar */}
                <mesh position={[6, 10, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.8, 1, 20, 12]} />
                    <meshStandardMaterial color="#444" roughness={0.7} />
                </mesh>
                <mesh position={[6, 0.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[2, 1, 2]} />
                    <meshStandardMaterial color="#222" />
                </mesh>

                {/* Main Screen Frame */}
                <mesh position={[0, 18, 0]} castShadow receiveShadow>
                    <boxGeometry args={[18, 11, 1]} />
                    <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
                </mesh>

                {/* Screen Area (Black backing) */}
                <mesh position={[0, 18, 0.51]}>
                    <planeGeometry args={[16, 9]} />
                    <meshBasicMaterial color="black" />
                </mesh>

                {/* Top Lights */}
                <mesh position={[-6, 23.8, 1]} rotation={[Math.PI / 4, 0, 0]}>
                    <boxGeometry args={[1.5, 0.5, 1]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[6, 23.8, 1]} rotation={[Math.PI / 4, 0, 0]}>
                    <boxGeometry args={[1.5, 0.5, 1]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[0, 23.8, 1]} rotation={[Math.PI / 4, 0, 0]}>
                    <boxGeometry args={[1.5, 0.5, 1]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
            </RigidBody>

            {/* HTML Overlay for YouTube - Moved outside RigidBody */}
            <Html
                position={[0, 18, 0.7]}
                transform
                sprite={false}
                occlude
                scale={1}
                style={{
                    width: '1280px',
                    height: '720px',
                    background: 'black',
                    pointerEvents: 'none'
                }}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'relative',
                        pointerEvents: 'auto'
                    }}
                    onMouseEnter={() => setShowControls(true)}
                    onMouseLeave={() => setShowControls(false)}
                >
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&loop=1&playlist=${videoId}&modestbranding=1&rel=0`}
                        title="Video Billboard"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        style={{ pointerEvents: 'auto' }}
                    />

                    {/* Interactive Controls Overlay */}
                    <div style={{
                        position: 'absolute',
                        bottom: '20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        display: 'flex',
                        gap: '10px',
                        background: 'rgba(0,0,0,0.7)',
                        padding: '10px',
                        borderRadius: '8px',
                        opacity: showControls ? 1 : 0,
                        transition: 'opacity 0.3s',
                        pointerEvents: 'auto'
                    }}>
                        <button
                            onClick={toggleMute}
                            style={{
                                background: isMuted ? '#ff4444' : '#44ff44',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: '4px',
                                color: 'white',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {isMuted ? 'UNMUTE' : 'MUTE'}
                        </button>

                        <div style={{ display: 'flex', gap: '5px' }}>
                            <input
                                type="text"
                                placeholder="Paste YouTube Link..."
                                value={customLink}
                                onChange={(e) => setCustomLink(e.target.value)}
                                style={{
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid #555',
                                    background: '#222',
                                    color: 'white',
                                    width: '200px'
                                }}
                            />
                            <button
                                onClick={handleCustomLinkSubmit}
                                style={{
                                    background: '#2196f3',
                                    border: 'none',
                                    padding: '8px 16px',
                                    borderRadius: '4px',
                                    color: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                PLAY
                            </button>
                        </div>
                    </div>
                </div>
            </Html>
        </group>
    );
}
