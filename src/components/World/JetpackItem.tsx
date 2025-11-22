import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { usePlayerStore } from '../../store/playerStore';
import { playerPositionRef } from '../../store/playerRef';
import { JetpackMesh } from './JetpackMesh';

interface JetpackItemProps {
    position: [number, number, number];
}

export function JetpackItem({ position }: JetpackItemProps) {
    const groupRef = useRef<THREE.Group>(null);
    const [hovered, setHovered] = useState(false);
    const setHasJetpack = usePlayerStore((state) => state.setHasJetpack);
    const hasJetpack = usePlayerStore((state) => state.hasJetpack);

    const [, get] = useKeyboardControls();
    const lastInteractTime = useRef(0);

    useFrame((state) => {
        if (groupRef.current) {
            // Floating animation
            groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.2;
            // Rotation
            groupRef.current.rotation.y += 0.02;

            // Check distance for interaction
            const playerPos = playerPositionRef;
            const dist = Math.sqrt(
                Math.pow(playerPos.x - position[0], 2) +
                Math.pow(playerPos.z - position[2], 2)
            );

            if (dist < 3) { // Interaction range
                const { interact } = get();
                if (interact && Date.now() - lastInteractTime.current > 500) {
                    setHasJetpack(true);
                    lastInteractTime.current = Date.now();
                }
            }
        }
    });

    const handleInteract = () => {
        setHasJetpack(true);
    };

    // Hide if already picked up
    if (hasJetpack) return null;

    return (
        <group
            ref={groupRef}
            position={position}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onClick={handleInteract}
        >
            {/* Visual Representation */}
            <JetpackMesh />

            {/* Label */}
            <Text
                position={[0, 1, 0]}
                fontSize={0.3}
                color="white"
                anchorX="center"
                anchorY="middle"
            >
                Jetpack
            </Text>

            {hovered && (
                <Text
                    position={[0, 1.4, 0]}
                    fontSize={0.2}
                    color="#ffff00"
                    anchorX="center"
                    anchorY="middle"
                >
                    Click or Press E to Pickup
                </Text>
            )}
        </group>
    );
}
