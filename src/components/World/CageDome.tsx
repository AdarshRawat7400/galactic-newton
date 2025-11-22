import { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

export function CageDome() {
    const radius = 140;
    const height = 100;
    const barCount = 48;

    // Material for the antique metal look
    const cageMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: '#3d2e22', // Dark bronze/brown
        metalness: 0.8,
        roughness: 0.4,
    }), []);

    // Generate vertical bars
    const bars = useMemo(() => {
        const items = [];
        for (let i = 0; i < barCount; i++) {
            const angle = (i / barCount) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            // Straight part
            items.push(
                <mesh
                    key={`bar-${i}`}
                    position={[x, height / 2, z]}
                    rotation={[0, -angle, 0]}
                    castShadow
                    receiveShadow
                >
                    <cylinderGeometry args={[0.3, 0.3, height, 8]} />
                    <primitive object={cageMaterial} />
                </mesh>
            );

            // Dome curve part (simplified as angled cylinders for now, or we can use a tube)
            // For a smooth dome, we might want to use a TubeGeometry along a curve, 
            // but for performance/simplicity, let's just curve them in.
            // Actually, let's use a Torus for the dome shape? No, that's horizontal.
            // Let's use a quarter-circle TubeGeometry for each bar's top.

            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(x, height, z),
                new THREE.Vector3(x * 0.7, height + 20, z * 0.7),
                new THREE.Vector3(0, height + 40, 0)
            ]);

            items.push(
                <mesh key={`dome-bar-${i}`} castShadow receiveShadow>
                    <tubeGeometry args={[curve, 20, 0.3, 8, false]} />
                    <primitive object={cageMaterial} />
                </mesh>
            );
        }
        return items;
    }, [cageMaterial]);

    // Generate horizontal rings
    const rings = useMemo(() => {
        const items = [];
        const ringHeights = [5, height * 0.4, height * 0.8, height];

        ringHeights.forEach((h, index) => {
            items.push(
                <mesh
                    key={`ring-${index}`}
                    position={[0, h, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    castShadow
                    receiveShadow
                >
                    <torusGeometry args={[radius, index === 0 ? 1 : 0.5, 16, 100]} />
                    <primitive object={cageMaterial} />
                </mesh>
            );
        });

        // Decorative "lace" ring
        items.push(
            <mesh
                key="deco-ring"
                position={[0, height * 0.4 - 2, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
                receiveShadow
            >
                <torusGeometry args={[radius, 0.2, 16, 100]} />
                <primitive object={cageMaterial} />
            </mesh>
        );

        return items;
    }, [cageMaterial]);

    return (
        <group>
            {/* We don't necessarily need physics for the sky/dome parts, 
                but the base bars might need collision if the player goes that far.
                For now, let's make the base a static collider. */}

            {/* Base Plinth */}
            <RigidBody type="fixed" colliders="trimesh">
                <mesh position={[0, -2, 0]} receiveShadow>
                    <cylinderGeometry args={[radius + 5, radius + 8, 4, 64]} />
                    <meshStandardMaterial color="#2a1f17" />
                </mesh>
            </RigidBody>

            {/* The Cage Structure */}
            <group>
                {bars}
                {rings}
            </group>

            {/* Finial (Top decoration) */}
            <mesh position={[0, height + 42, 0]} castShadow receiveShadow>
                <sphereGeometry args={[3, 16, 16]} />
                <primitive object={cageMaterial} />
            </mesh>
            <mesh position={[0, height + 45, 0]} castShadow receiveShadow>
                <torusGeometry args={[1.5, 0.3, 16, 32]} />
                <primitive object={cageMaterial} />
            </mesh>
        </group>
    );
}
