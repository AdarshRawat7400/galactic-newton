import { RigidBody } from '@react-three/rapier';
import { useTimeStore } from '../../store/timeStore';
import * as THREE from 'three';

interface FloodLightProps {
    position: [number, number, number];
}

// Shared Geometries and Materials
const baseGeo = new THREE.CylinderGeometry(0.8, 1.0, 1.5, 8);
const poleGeo = new THREE.CylinderGeometry(0.4, 0.6, 18, 8); // Taller pole (18 units)
const ringGeo = new THREE.TorusGeometry(1.5, 0.1, 8, 16); // Mounting ring
const headGeo = new THREE.BoxGeometry(0.8, 0.4, 0.6); // Individual light head
const glassGeo = new THREE.PlaneGeometry(0.7, 0.3);

const metalMat = new THREE.MeshStandardMaterial({ color: "#888888", roughness: 0.4, metalness: 0.6 }); // Galvanized steel look

export function FloodLight({ position }: FloodLightProps) {
    const { timeOfDay } = useTimeStore();
    const isNight = timeOfDay < 6 || timeOfDay > 18;

    // Create 6 lights in a circle
    const lightHeads = Array.from({ length: 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        const radius = 1.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const rotationY = -angle; // Face outward

        return (
            <group key={i} position={[x, 17.5, z]} rotation={[0, rotationY, Math.PI / 6]}> {/* Angled down 30 deg */}
                <mesh geometry={headGeo} material={metalMat} castShadow />
                {/* Emissive Face */}
                <mesh position={[0, -0.21, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={glassGeo}>
                    <meshStandardMaterial
                        color="#ffffff"
                        emissive="#ffffff"
                        emissiveIntensity={isNight ? 5 : 0}
                    />
                </mesh>
                {/* Individual Spotlights for visual effect */}
                {isNight && (
                    <spotLight
                        position={[0, 0, 0]}
                        target-position={[0, -10, 0]}
                        intensity={10}
                        angle={0.6}
                        penumbra={0.5}
                        distance={40}
                        castShadow={false}
                        color="#ffffff"
                    />
                )}
            </group>
        );
    });

    return (
        <group position={position}>
            <RigidBody type="fixed" colliders="cuboid">
                {/* Base */}
                <mesh position={[0, 0.75, 0]} geometry={baseGeo} material={metalMat} castShadow />

                {/* Pole */}
                <mesh position={[0, 9, 0]} geometry={poleGeo} material={metalMat} castShadow />

                {/* Mounting Ring */}
                <mesh position={[0, 17.5, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={ringGeo} material={metalMat} />

                {/* Light Heads */}
                {lightHeads}
            </RigidBody>

            {/* Main Area Light - High Intensity, Wide Range */}
            <pointLight
                position={[0, 16, 0]}
                intensity={isNight ? 50 : 0}
                distance={120}
                decay={1.5}
                color="#ffffff"
                castShadow={false}
            />
        </group>
    );
}
