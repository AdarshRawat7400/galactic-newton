import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { Tree } from './Tree';

interface ParkProps {
    position: [number, number, number];
    size: [number, number, number];
}

// Re-use materials for performance
const grassMaterial = new THREE.MeshStandardMaterial({
    color: '#4caf50',
    roughness: 1,
    metalness: 0
});

const waterMaterial = new THREE.MeshStandardMaterial({
    color: '#4fa4b8',
    roughness: 0.1,
    metalness: 0.8,
    transparent: true,
    opacity: 0.9
});

const stoneMaterial = new THREE.MeshStandardMaterial({
    color: '#888888',
    roughness: 0.8
});

export function Park({ position, size }: ParkProps) {
    const [width, , depth] = size;

    return (
        <group position={position}>
            {/* Grass Base */}
            <mesh position={[0, 0.1, 0]} receiveShadow>
                <boxGeometry args={[width, 0.2, depth]} />
                <primitive object={grassMaterial} />
            </mesh>

            {/* Pond Border (Stone) */}
            <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <ringGeometry args={[width / 4, width / 3.5, 32]} />
                <primitive object={stoneMaterial} />
            </mesh>

            {/* Pond Water */}
            <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[width / 4, 32]} />
                <primitive object={waterMaterial} />
            </mesh>

            {/* Trees */}
            <group position={[-width / 3, 0, -depth / 3]}>
                <Tree position={[0, 0, 0]} />
            </group>
            <group position={[width / 3, 0, depth / 3]}>
                <Tree position={[0, 0, 0]} />
            </group>
            <group position={[width / 3, 0, -depth / 3]}>
                <Tree position={[0, 0, 0]} />
            </group>
            <group position={[-width / 3, 0, depth / 3]}>
                <Tree position={[0, 0, 0]} />
            </group>

            {/* Physics for the base (so player can walk on it) */}
            <RigidBody type="fixed" colliders="cuboid">
                <mesh position={[0, 0.1, 0]}>
                    <boxGeometry args={[width, 0.2, depth]} />
                    <meshBasicMaterial visible={false} />
                </mesh>
            </RigidBody>
        </group>
    );
}
