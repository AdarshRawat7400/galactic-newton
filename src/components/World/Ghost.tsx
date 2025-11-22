import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';

export function Ghost({ position }: { position: [number, number, number] }) {
    const ref = useRef<Mesh>(null);

    useFrame((state) => {
        if (ref.current) {
            ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.2;
        }
    });

    return (
        <mesh ref={ref} position={position} castShadow>
            <sphereGeometry args={[0.4, 32, 32]} />
            <meshStandardMaterial
                color="#aaddff"
                emissive="#aaddff"
                emissiveIntensity={2}
                transparent
                opacity={0.8}
            />
            <pointLight distance={3} intensity={2} color="#aaddff" />
        </mesh>
    );
}
