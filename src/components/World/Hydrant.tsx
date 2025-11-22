import { RigidBody } from '@react-three/rapier';

interface HydrantProps {
    position: [number, number, number];
}

export function Hydrant({ position }: HydrantProps) {
    return (
        <RigidBody type="fixed" colliders="hull" position={position}>
            <group>
                {/* Main Body */}
                <mesh position={[0, 0.4, 0]} castShadow>
                    <cylinderGeometry args={[0.15, 0.2, 0.8]} />
                    <meshStandardMaterial color="#cc0000" />
                </mesh>
                {/* Top Cap */}
                <mesh position={[0, 0.85, 0]}>
                    <sphereGeometry args={[0.16]} />
                    <meshStandardMaterial color="#cc0000" />
                </mesh>
                {/* Side Caps */}
                <mesh position={[0, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.5]} />
                    <meshStandardMaterial color="#990000" />
                </mesh>
            </group>
        </RigidBody>
    );
}
