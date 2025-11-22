import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Dome() {
    const cageRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (cageRef.current) {
            // Very slow rotation to make it feel ominous/disorienting
            cageRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.05;
        }
    });

    return (
        <group position={[0, -10, 0]}>
            <group ref={cageRef}>
                {/* Wireframe Cage Removed as per user request */}
            </group>

            {/* Faint Atmosphere Sphere to give "depressing" vibe */}
            <mesh>
                <sphereGeometry args={[175, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshBasicMaterial
                    color="#000000"
                    transparent
                    opacity={0.2}
                    side={THREE.BackSide} // Render on inside
                />
            </mesh>
        </group>
    );
}
