import { RigidBody } from '@react-three/rapier';
import { useTimeStore } from '../../store/timeStore';
import * as THREE from 'three';

interface StreetLampProps {
    position: [number, number, number];
}

// Shared Geometries and Materials
const baseGeo = new THREE.CylinderGeometry(0.3, 0.4, 0.8, 8);
const poleGeo = new THREE.CylinderGeometry(0.1, 0.2, 4.2, 8);
const ringGeo = new THREE.TorusGeometry(0.12, 0.04, 8, 16);
const holderGeo = new THREE.CylinderGeometry(0.2, 0.1, 0.4, 6);
const glassGeo = new THREE.CylinderGeometry(0.3, 0.2, 0.8, 6);
const frameGeo = new THREE.BoxGeometry(0.02, 0.8, 0.02);
const capGeo = new THREE.ConeGeometry(0.4, 0.4, 6);
const finialGeo = new THREE.SphereGeometry(0.08, 8, 8);
const bulbGeo = new THREE.SphereGeometry(0.1, 8, 8);

const metalMat = new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.6 });
const ringMat = new THREE.MeshStandardMaterial({ color: "#1a1a1a" });

export function StreetLamp({ position }: StreetLampProps) {
    const { timeOfDay } = useTimeStore();
    const isNight = timeOfDay < 6 || timeOfDay > 18;
    const lightColor = "#ffaa00";

    return (
        <group position={position}>
            <RigidBody type="fixed" colliders="cuboid">
                {/* Base */}
                <mesh position={[0, 0.4, 0]} geometry={baseGeo} material={metalMat} castShadow />

                {/* Pole */}
                <mesh position={[0, 2.5, 0]} geometry={poleGeo} material={metalMat} castShadow />

                {/* Decorative Ring on Pole */}
                <mesh position={[0, 3.5, 0]} geometry={ringGeo} material={ringMat} />
            </RigidBody>

            {/* Lantern Structure */}
            <group position={[0, 4.6, 0]}>
                {/* Lantern Base Holder */}
                <mesh position={[0, -0.4, 0]} geometry={holderGeo} material={metalMat} />

                {/* Main Glass Chamber */}
                <mesh position={[0, 0.1, 0]} geometry={glassGeo}>
                    <meshStandardMaterial
                        color={isNight ? "#ffdd88" : "#8899aa"}
                        emissive={isNight ? lightColor : "#000000"}
                        emissiveIntensity={isNight ? 1 : 0}
                        transparent
                        opacity={0.9}
                        roughness={0.2}
                    />
                </mesh>

                {/* Metal Frame for Glass (Vertical Bars) */}
                {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                    <mesh key={i} rotation={[0, (angle * Math.PI) / 180, 0]} position={[0, 0.1, 0]}>
                        <group position={[0.24, 0, 0]}> {/* Offset to edge of cylinder */}
                            <mesh geometry={frameGeo} material={metalMat} />
                        </group>
                    </mesh>
                ))}

                {/* Lantern Top Cap */}
                <mesh position={[0, 0.6, 0]} geometry={capGeo} material={metalMat} />

                {/* Finial (Top Spike) */}
                <mesh position={[0, 0.9, 0]} geometry={finialGeo} material={metalMat} />

                {/* Inner Bulb (Bright Core) */}
                <mesh position={[0, 0, 0]} geometry={bulbGeo}>
                    <meshStandardMaterial
                        color={lightColor}
                        emissive={lightColor}
                        emissiveIntensity={isNight ? 5 : 0}
                    />
                </mesh>
            </group>

            {/* Actual Light Source - High Intensity for Night */}
            {/* Performance Optimization: Disabled shadows for street lamps to save resources */}
            {/* Actual Light Source - Re-enabled with reduced count */}
            {/* Shadows disabled for performance */}
            <pointLight
                position={[0, 4.6, 0]}
                intensity={isNight ? 12 : 0}
                distance={50}
                decay={2}
                color={lightColor}
                castShadow={false}
            />
        </group>
    );
}
