import { RigidBody, CuboidCollider } from '@react-three/rapier';

export function Boundaries() {
    const radius = 130;
    const height = 50;
    const wallCount = 32; // Number of segments for the circle
    const wallWidth = (2 * Math.PI * radius) / wallCount; // Approx width to close the circle
    const thickness = 2;

    const walls = [];
    for (let i = 0; i < wallCount; i++) {
        const angle = (i / wallCount) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const rotation = -angle; // Face inward/outward

        walls.push(
            <CuboidCollider
                key={i}
                args={[thickness, height, wallWidth / 2 + 1]} // Add overlap
                position={[x, height / 2, z]}
                rotation={[0, rotation, 0]}
            />
        );
    }

    return (
        <group>
            <RigidBody type="fixed" colliders={false}>
                {walls}
            </RigidBody>
            {/* Visual Cage */}
            <mesh position={[0, height / 2, 0]}>
                <cylinderGeometry args={[radius, radius, height, 32, 5, true]} />
                <meshStandardMaterial
                    color="#00ffff"
                    wireframe
                    emissive="#00ffff"
                    emissiveIntensity={0.5}
                    transparent
                    opacity={0.3}
                />
            </mesh>
        </group>
    );
}
