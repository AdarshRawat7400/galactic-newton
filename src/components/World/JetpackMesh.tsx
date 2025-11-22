import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function JetpackMesh() {
    const exhaustRef1 = useRef<THREE.Mesh>(null);
    const exhaustRef2 = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (exhaustRef1.current && exhaustRef2.current) {
            // Simple flicker effect for engine glow
            const intensity = 0.5 + Math.random() * 0.5;
            (exhaustRef1.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
            (exhaustRef2.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
        }
    });

    return (
        <group>
            {/* Main Pack */}
            <mesh castShadow>
                <boxGeometry args={[0.5, 0.8, 0.3]} />
                <meshStandardMaterial color="#ffaa00" emissive="#ffaa00" emissiveIntensity={0.2} />
            </mesh>

            {/* Thrusters */}
            <mesh position={[-0.2, -0.3, 0.1]} ref={exhaustRef1}>
                <cylinderGeometry args={[0.1, 0.15, 0.4]} />
                <meshStandardMaterial color="#333" emissive="#ff4400" emissiveIntensity={0} />
            </mesh>
            <mesh position={[0.2, -0.3, 0.1]} ref={exhaustRef2}>
                <cylinderGeometry args={[0.1, 0.15, 0.4]} />
                <meshStandardMaterial color="#333" emissive="#ff4400" emissiveIntensity={0} />
            </mesh>
        </group>
    );
}
