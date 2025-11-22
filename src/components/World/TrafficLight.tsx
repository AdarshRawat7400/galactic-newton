import { RigidBody } from '@react-three/rapier';

interface TrafficLightProps {
    position: [number, number, number];
    rotation?: [number, number, number];
}

export function TrafficLight({ position, rotation = [0, 0, 0] }: TrafficLightProps) {
    return (
        <group position={position} rotation={rotation}>
            <RigidBody type="fixed" colliders="cuboid">
                {/* Pole */}
                <mesh position={[0, 2, 0]} castShadow>
                    <cylinderGeometry args={[0.1, 0.1, 4]} />
                    <meshStandardMaterial color="#333" />
                </mesh>

                {/* Light Box */}
                <mesh position={[0, 3.5, 0.4]}>
                    <boxGeometry args={[0.4, 1, 0.3]} />
                    <meshStandardMaterial color="#222" />
                </mesh>

                {/* Lights */}
                {/* Red */}
                <mesh position={[0, 3.8, 0.56]}>
                    <circleGeometry args={[0.1]} />
                    <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
                </mesh>
                {/* Yellow */}
                <mesh position={[0, 3.5, 0.56]}>
                    <circleGeometry args={[0.1]} />
                    <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
                </mesh>
                {/* Green */}
                <mesh position={[0, 3.2, 0.56]}>
                    <circleGeometry args={[0.1]} />
                    <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
                </mesh>
            </RigidBody>
        </group>
    );
}
