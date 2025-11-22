import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';

interface NPCProps {
    position: [number, number, number];
    color?: string;
}

type NPCState = 'idle' | 'walking';

export function NPC({ position, color = '#44aa88' }: NPCProps) {
    const rigidBody = useRef<RapierRigidBody>(null);
    const [state, setState] = useState<NPCState>('idle');

    // Movement state refs (to avoid re-renders)
    const targetPos = useRef(new THREE.Vector3(position[0], position[1], position[2]));
    const idleTimer = useRef(0);
    const currentPos = useRef(new THREE.Vector3(position[0], position[1], position[2]));
    const moveSpeed = 2;

    // Random sidewalk bounds (approximate based on Town layout)
    // Sidewalks are usually along the roads.
    // Let's keep them within a local area of their spawn for now to avoid walking into walls.
    const spawnPos = useMemo(() => new THREE.Vector3(position[0], position[1], position[2]), [position]);
    const wanderRadius = 10;

    useFrame((_, delta) => {
        if (!rigidBody.current) return;

        const currentTranslation = rigidBody.current.translation();
        currentPos.current.set(currentTranslation.x, currentTranslation.y, currentTranslation.z);

        if ((state as any) === 'idle') {
            idleTimer.current -= delta;
            if (idleTimer.current <= 0) {
                // Pick new target
                const angle = Math.random() * Math.PI * 2;
                const dist = Math.random() * wanderRadius;
                targetPos.current.set(
                    spawnPos.x + Math.cos(angle) * dist,
                    currentPos.current.y,
                    spawnPos.z + Math.sin(angle) * dist
                );

                // Switch to walking
                setState('walking');
            }
        } else {
            // Walking
            const direction = new THREE.Vector3().subVectors(targetPos.current, currentPos.current);
            direction.y = 0; // Keep horizontal
            const dist = direction.length();

            if (dist < 0.2) {
                // Reached target
                setState('idle');
                idleTimer.current = 1 + Math.random() * 3; // Idle for 1-4 seconds
            } else {
                direction.normalize();

                // Move via Velocity (Dynamic)
                const moveStep = direction.multiplyScalar(moveSpeed);
                rigidBody.current.setLinvel({ x: moveStep.x, y: 0, z: moveStep.z }, true);

                // Rotate to face direction
                const angle = Math.atan2(direction.x, direction.z);
                const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
                rigidBody.current.setRotation(q, true);
            }
        }
    });

    return (
        <RigidBody
            ref={rigidBody}
            type="dynamic"
            position={position}
            colliders="hull"
            lockRotations
            linearDamping={0.5}
            angularDamping={0.5}
        >
            <group>
                {/* Body */}
                <mesh position={[0, 0.9, 0]} castShadow>
                    <capsuleGeometry args={[0.3, 1.2, 4, 8]} />
                    <meshStandardMaterial color={color} />
                </mesh>

                {/* Head/Eyes indicator */}
                <mesh position={[0, 1.5, 0.25]}>
                    <boxGeometry args={[0.4, 0.15, 0.2]} />
                    <meshStandardMaterial color="white" />
                </mesh>
            </group>
        </RigidBody>
    );
}
