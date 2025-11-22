import { RigidBody } from '@react-three/rapier';

interface TreeProps {
    position: [number, number, number];
}

export function Tree({ position }: TreeProps) {
    return (
        <group position={position}>
            {/* Trunk */}
            <RigidBody type="fixed" colliders="cuboid">
                <mesh position={[0, 1, 0]} castShadow>
                    <cylinderGeometry args={[0.2, 0.3, 2]} />
                    <meshStandardMaterial color="#5D4037" />
                </mesh>
            </RigidBody>

            {/* Foliage */}
            <mesh position={[0, 2.5, 0]} castShadow>
                <coneGeometry args={[1.5, 3, 8]} />
                <meshStandardMaterial color="#2E7D32" />
            </mesh>
            <mesh position={[0, 3.5, 0]} castShadow>
                <coneGeometry args={[1.2, 2.5, 8]} />
                <meshStandardMaterial color="#388E3C" />
            </mesh>
        </group>
    );
}
