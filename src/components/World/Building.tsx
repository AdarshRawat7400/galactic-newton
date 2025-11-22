import { useMemo } from 'react';
import { RigidBody } from '@react-three/rapier';
import { useTimeStore } from '../../store/timeStore';
import * as THREE from 'three';

interface BuildingProps {
    position: [number, number, number];
    size: [number, number, number];
    color: string;
}

export function Building({ position, size, color }: BuildingProps) {
    const [width, height, depth] = size;

    const { timeOfDay } = useTimeStore();
    const isNight = timeOfDay < 6 || timeOfDay > 18;

    // Generate windows texture procedurally (Diffuse + Emissive)
    const { diffuseMap, emissiveMap } = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const context = canvas.getContext('2d');

        const emissiveCanvas = document.createElement('canvas');
        emissiveCanvas.width = 64;
        emissiveCanvas.height = 64;
        const emissiveContext = emissiveCanvas.getContext('2d');

        if (context && emissiveContext) {
            // Base color
            context.fillStyle = color;
            context.fillRect(0, 0, 64, 64);

            // Emissive base (black = no light)
            emissiveContext.fillStyle = '#000000';
            emissiveContext.fillRect(0, 0, 64, 64);

            // Draw windows
            const windowSize = 8;
            const gap = 4;

            for (let y = gap; y < 64; y += windowSize + gap) {
                for (let x = gap; x < 64; x += windowSize + gap) {
                    // Draw window frame/background
                    context.fillStyle = '#1a1a1a';
                    context.fillRect(x, y, windowSize, windowSize);

                    if (Math.random() > 0.3) { // 70% chance of window existing
                        // Logic for lit windows:
                        // If night: 15% chance of being lit (Reduced from 40%)
                        // If day: 5% chance
                        const isLit = isNight ? Math.random() > 0.85 : Math.random() > 0.95;

                        if (isLit) {
                            context.fillStyle = '#ffff99'; // Lit Yellow (Diffuse)
                            emissiveContext.fillStyle = '#ffaa00'; // Emissive Color (Warm Orange/Yellow)
                        } else {
                            context.fillStyle = '#2a2a2a'; // Dark Grey
                            // Emissive remains black
                        }
                        context.fillRect(x, y, windowSize, windowSize);

                        if (isLit) {
                            emissiveContext.fillRect(x, y, windowSize, windowSize);

                            // Add "Person" silhouette (Shadow behind window)
                            if (Math.random() > 0.4) { // 60% chance of a person if window is lit
                                const silhouetteColor = '#000000';
                                const sWidth = windowSize * 0.4;
                                const sHeight = windowSize * 0.6;
                                const sX = x + (windowSize - sWidth) / 2;
                                const sY = y + (windowSize - sHeight); // Bottom aligned

                                // Draw on Diffuse (Black shape)
                                context.fillStyle = silhouetteColor;
                                context.fillRect(sX, sY, sWidth, sHeight);
                                // Draw Head
                                context.fillRect(x + (windowSize - sWidth * 0.6) / 2, y + (windowSize - sHeight) - sWidth * 0.5, sWidth * 0.6, sWidth * 0.6);

                                // Draw on Emissive (Block light -> Black)
                                emissiveContext.fillStyle = '#000000';
                                emissiveContext.fillRect(sX, sY, sWidth, sHeight);
                                emissiveContext.fillRect(x + (windowSize - sWidth * 0.6) / 2, y + (windowSize - sHeight) - sWidth * 0.5, sWidth * 0.6, sWidth * 0.6);
                            }
                        }
                    }
                }
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.magFilter = THREE.NearestFilter;

        const emissiveTex = new THREE.CanvasTexture(emissiveCanvas);
        emissiveTex.magFilter = THREE.NearestFilter;

        return { diffuseMap: tex, emissiveMap: emissiveTex };
    }, [color, isNight]);

    return (
        <RigidBody type="fixed" colliders="cuboid" position={position}>
            <mesh castShadow receiveShadow>
                <boxGeometry args={size} />
                <meshStandardMaterial
                    map={diffuseMap}
                    color={color}
                    emissiveMap={emissiveMap}
                    emissive="#ffffff"
                    emissiveIntensity={isNight ? 8 : 0} // High intensity to match lamps
                />
            </mesh>
            {/* Roof */}
            <mesh position={[0, height / 2 + 0.1, 0]} receiveShadow>
                <boxGeometry args={[width - 0.5, 0.2, depth - 0.5]} />
                <meshStandardMaterial color="#333" />
            </mesh>
        </RigidBody>
    );
}
