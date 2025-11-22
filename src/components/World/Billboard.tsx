import { RigidBody } from '@react-three/rapier';
import { useState, useEffect } from 'react';
import * as THREE from 'three';

interface BillboardProps {
    position: [number, number, number];
    rotation?: [number, number, number];
    imageUrl?: string;
}

export function Billboard({ position, rotation = [0, 0, 0], imageUrl }: BillboardProps) {
    const [texture, setTexture] = useState<THREE.Texture | null>(null);

    useEffect(() => {
        if (!imageUrl) {
            setTexture(null);
            return;
        }

        const loader = new THREE.TextureLoader();
        loader.load(
            imageUrl,
            (loadedTexture) => {
                loadedTexture.wrapS = THREE.RepeatWrapping;
                loadedTexture.wrapT = THREE.RepeatWrapping;
                loadedTexture.repeat.set(1, 1);
                loadedTexture.needsUpdate = true;
                setTexture(loadedTexture);
            },
            undefined,
            () => {
                // Silently fail or warn, but don't crash
                setTexture(null);
            }
        );
    }, [imageUrl]);

    return (
        <group position={position} rotation={rotation}>
            <RigidBody type="fixed" colliders="hull">
                {/* Pole */}
                <mesh position={[0, 3, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.3, 0.3, 6, 8]} />
                    <meshStandardMaterial color="#444" roughness={0.8} />
                </mesh>

                {/* Frame/Backing */}
                <mesh position={[0, 6, 0]} castShadow receiveShadow>
                    <boxGeometry args={[8, 4, 0.5]} />
                    <meshStandardMaterial color="#333" />
                </mesh>

                {/* Front Display */}
                <mesh position={[0, 6, 0.26]} receiveShadow>
                    <planeGeometry args={[7.6, 3.6]} />
                    {texture ? (
                        <meshBasicMaterial map={texture} />
                    ) : (
                        <meshStandardMaterial
                            color="#ffffff"
                            roughness={0.2}
                            emissive="#ffffff"
                            emissiveIntensity={0.1}
                        />
                    )}
                </mesh>

                {/* Back Display */}
                <mesh position={[0, 6, -0.26]} rotation={[0, Math.PI, 0]} receiveShadow>
                    <planeGeometry args={[7.6, 3.6]} />
                    {texture ? (
                        <meshBasicMaterial map={texture} />
                    ) : (
                        <meshStandardMaterial
                            color="#ffffff"
                            roughness={0.2}
                            emissive="#ffffff"
                            emissiveIntensity={0.1}
                        />
                    )}
                </mesh>

                {/* Top Lights (Fake) */}
                <mesh position={[-2, 8.2, 0.5]} rotation={[Math.PI / 4, 0, 0]}>
                    <boxGeometry args={[0.5, 0.2, 0.5]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[2, 8.2, 0.5]} rotation={[Math.PI / 4, 0, 0]}>
                    <boxGeometry args={[0.5, 0.2, 0.5]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
            </RigidBody>
        </group>
    );
}
