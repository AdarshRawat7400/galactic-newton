import { RigidBody } from '@react-three/rapier';

interface TrashCanProps {
    position: [number, number, number];
}

export function TrashCan({ position }: TrashCanProps) {
    return (
        <RigidBody type="dynamic" colliders="hull" position={position} mass={1}>
            <group>
                <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.25, 0.2, 0.8]} />
                    <meshStandardMaterial color="#4a5a6a" metalness={0.5} roughness={0.4} />
                </mesh>
            </group>
        </RigidBody>
    );
}
