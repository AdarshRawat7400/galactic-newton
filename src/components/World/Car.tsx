import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import { PositionalAudio } from '@react-three/drei';
import * as THREE from 'three';

interface CarProps {
    position: [number, number, number];
    rotation?: [number, number, number];
    speed?: number;
    color?: string;
    type?: 'sedan' | 'suv' | 'truck';
}

export function Car({
    position,
    rotation = [0, 0, 0],
    speed = 5,
    color = '#ff0000',
    type = 'sedan'
}: CarProps) {
    console.log("Car spawned at", position);
    const rigidBody = useRef<RapierRigidBody>(null);

    // Store current rotation in a ref so we can modify it
    const currentRotation = useRef(new THREE.Euler(...rotation));
    const lastTurnTime = useRef(0);

    // Traffic Stop State
    const isStopped = useRef(false);
    const stopStartTime = useRef(0);
    const stopDuration = useRef(0);
    const lastStopTime = useRef(0);

    // Procedural Geometry based on type
    const dimensions = useMemo(() => {
        switch (type) {
            case 'truck': return { body: [2.2, 1.5, 4.5], cabin: [2, 1.2, 1.5], cabinPos: 1 };
            case 'suv': return { body: [2, 1.2, 4], cabin: [1.8, 0.8, 2.5], cabinPos: 0 };
            default: return { body: [1.8, 0.8, 3.5], cabin: [1.6, 0.7, 1.8], cabinPos: -0.2 }; // sedan
        }
    }, [type]);

    useFrame((_, delta) => {
        if (rigidBody.current) {
            const currentPos = rigidBody.current.translation();

            // Calculate forward vector from current rotation
            const forward = new THREE.Vector3(0, 0, 1).applyEuler(currentRotation.current);

            // Move forward
            const moveDistance = speed * delta;
            let newPos = {
                x: currentPos.x + forward.x * moveDistance,
                y: currentPos.y,
                z: currentPos.z + forward.z * moveDistance
            };

            // --- Turning Logic ---
            const blockSize = 25;
            // Intersections are at (xBlock + 12.5, zBlock + 12.5)

            // Find nearest intersection center
            const nearestX = Math.round((newPos.x - 12.5) / blockSize) * blockSize + 12.5;
            const nearestZ = Math.round((newPos.z - 12.5) / blockSize) * blockSize + 12.5;

            const distToIntersection = Math.sqrt(Math.pow(newPos.x - nearestX, 2) + Math.pow(newPos.z - nearestZ, 2));

            // --- Traffic Stop Logic ---
            // If close to intersection and not already stopped/turning
            if (distToIntersection < 8.0 && !isStopped.current && Date.now() - lastStopTime.current > 5000) {
                // 40% chance to stop at "red light"
                if (Math.random() < 0.4) {
                    isStopped.current = true;
                    stopStartTime.current = Date.now();
                    stopDuration.current = 2000 + Math.random() * 3000; // Stop for 2-5 seconds
                } else {
                    // If we didn't stop, mark as "passed" so we don't check again for this intersection
                    lastStopTime.current = Date.now();
                }
            }

            // Handle Stopping
            if (isStopped.current) {
                if (Date.now() - stopStartTime.current > stopDuration.current) {
                    isStopped.current = false;
                    lastStopTime.current = Date.now();
                } else {
                    // Stop the car
                    rigidBody.current.setNextKinematicTranslation(currentPos);
                    return; // Skip movement logic
                }
            }

            // If close to intersection and cooldown passed (Turning Logic)
            if (distToIntersection < 1.0 && Date.now() - lastTurnTime.current > 2000) {
                // 80% chance to turn
                if (Math.random() < 0.8) {
                    const turnDir = Math.random() > 0.5 ? 1 : -1; // Left or Right

                    // Rotate 90 degrees
                    currentRotation.current.y += turnDir * Math.PI / 2;

                    // Snap position to intersection center + offset to align with new lane
                    // New Forward
                    // const newForward = new THREE.Vector3(0, 0, 1).applyEuler(currentRotation.current);

                    // Offset perpendicular to new forward (Right side)
                    const right = new THREE.Vector3(1, 0, 0).applyEuler(currentRotation.current);
                    // Right hand traffic: Offset is +2.5 along the Right vector

                    newPos.x = nearestX + right.x * 2.5;
                    newPos.z = nearestZ + right.z * 2.5;

                    // Update rotation of rigid body
                    const q = new THREE.Quaternion().setFromEuler(currentRotation.current);
                    rigidBody.current.setRotation(q, true);

                    lastTurnTime.current = Date.now();
                }
            }

            // --- Boundary Wrapping ---
            const mapSize = 250; // 10 * 25
            const halfMap = mapSize / 2;

            if (Math.abs(newPos.x) > halfMap + 10) {
                newPos.x = -Math.sign(newPos.x) * halfMap;
            }
            if (Math.abs(newPos.z) > halfMap + 10) {
                newPos.z = -Math.sign(newPos.z) * halfMap;
            }

            rigidBody.current.setNextKinematicTranslation(newPos);
        }
    });

    return (
        <RigidBody
            ref={rigidBody}
            type="kinematicPosition"
            position={position}
            rotation={rotation}
            colliders="cuboid"
        >
            <group>
                {/* Audio */}
                <PositionalAudio
                    url="/sounds/car_engine.wav"
                    distance={5}
                    loop
                    autoplay
                    // @ts-ignore
                    volume={0.05}
                />

                {/* Chassis Body */}
                <mesh position={[0, 0.6, 0]} castShadow>
                    <boxGeometry args={dimensions.body as [number, number, number]} />
                    <meshStandardMaterial color={color} />
                </mesh>

                {/* Cabin / Top */}
                <mesh position={[0, 1.4, dimensions.cabinPos]} castShadow>
                    <boxGeometry args={dimensions.cabin as [number, number, number]} />
                    <meshStandardMaterial color="#333" /> {/* Dark glass/roof */}
                </mesh>

                {/* Bumpers */}
                <mesh position={[0, 0.4, dimensions.body[2] / 2 + 0.1]}>
                    <boxGeometry args={[dimensions.body[0], 0.3, 0.2]} />
                    <meshStandardMaterial color="#222" />
                </mesh>
                <mesh position={[0, 0.4, -dimensions.body[2] / 2 - 0.1]}>
                    <boxGeometry args={[dimensions.body[0], 0.3, 0.2]} />
                    <meshStandardMaterial color="#222" />
                </mesh>

                {/* Wheels */}
                <mesh position={[0.9, 0.4, 1]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[-0.9, 0.4, 1]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[0.9, 0.4, -1]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[-0.9, 0.4, -1]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
                    <meshStandardMaterial color="#111" />
                </mesh>

                {/* Headlights */}
                <mesh position={[0.6, 0.6, dimensions.body[2] / 2 + 0.01]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.4, 0.2, 0.1]} />
                    <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
                </mesh>
                <mesh position={[-0.6, 0.6, dimensions.body[2] / 2 + 0.01]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.4, 0.2, 0.1]} />
                    <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
                </mesh>

                {/* Taillights */}
                <mesh position={[0.6, 0.6, -dimensions.body[2] / 2 - 0.01]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.4, 0.2, 0.1]} />
                    <meshStandardMaterial color="#f00" emissive="#f00" emissiveIntensity={1} />
                </mesh>
                <mesh position={[-0.6, 0.6, -dimensions.body[2] / 2 - 0.01]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.4, 0.2, 0.1]} />
                    <meshStandardMaterial color="#f00" emissive="#f00" emissiveIntensity={1} />
                </mesh>
            </group>
        </RigidBody>
    );
}
