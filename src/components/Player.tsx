import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { CapsuleCollider, RigidBody, RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { playerPositionRef } from '../store/playerRef';
import { usePlayerStore } from '../store/playerStore';
import { JetpackMesh } from './World/JetpackMesh';

const SPEED = 5;
const RUN_SPEED = 10;
const JUMP_FORCE = 5;
const ROTATION_SPEED = 10;

export function Player() {
    const body = useRef<RapierRigidBody>(null);
    const [, get] = useKeyboardControls();
    const { gl } = useThree();
    const { respawnSignal } = useGameStore();
    const grounded = useRef(false);

    // Camera state
    const cameraState = useRef({
        yaw: 0,
        pitch: 0.3, // Slight downward angle
        distance: 10,
        lastMouseTime: 0,
        lookAt: null as THREE.Vector3 | null
    });

    useEffect(() => {
        const onMouseMove = (e: MouseEvent) => {
            if (document.pointerLockElement === gl.domElement) {
                cameraState.current.yaw -= e.movementX * 0.002;
                cameraState.current.pitch -= e.movementY * 0.002;

                // Clamp pitch - allow looking up (negative) and down (positive)
                // Range: -PI/3 (looking up) to PI/2 - 0.1 (top-down)
                cameraState.current.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 2 - 0.1, cameraState.current.pitch));

                cameraState.current.lastMouseTime = Date.now();
            }
        };

        const onClick = () => {
            gl.domElement.requestPointerLock();
        };

        document.addEventListener('mousemove', onMouseMove);
        gl.domElement.addEventListener('click', onClick);

        return () => {
            document.removeEventListener('mousemove', onMouseMove);
            gl.domElement.removeEventListener('click', onClick);
        };
    }, [gl.domElement]);

    // Respawn Logic
    useEffect(() => {
        if (body.current) {
            body.current.setTranslation({ x: 0, y: 5, z: 0 }, true);
            body.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
        }
    }, [respawnSignal]);

    // Direct key listener for Z as backup
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === 'z') usePlayerStore.getState().setPressingFly(true);
        };
        const onKeyUp = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === 'z') usePlayerStore.getState().setPressingFly(false);
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    useFrame((state, delta) => {
        if (!body.current) return;

        const { forward, backward, left, right, jump, run, fly } = get();
        const velocity = body.current.linvel();
        const bodyPos = body.current.translation();

        // Update shared ref for UI (Minimap)
        playerPositionRef.set(bodyPos.x, bodyPos.y, bodyPos.z);

        // Kill Floor Check: If player falls below -2 (just below ground), reset position
        if (bodyPos.y < -2) {
            body.current.setTranslation({ x: 0, y: 5, z: 0 }, true);
            body.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
            return; // Skip rest of frame
        }

        // Check grounded state (simple check for now, can be improved with raycast)
        grounded.current = Math.abs(velocity.y) < 0.1;

        // Movement Logic
        // Get camera forward direction (projected on XZ plane)
        const cameraForward = new THREE.Vector3();
        state.camera.getWorldDirection(cameraForward);
        cameraForward.y = 0;
        cameraForward.normalize();

        const cameraRight = new THREE.Vector3();
        cameraRight.crossVectors(cameraForward, new THREE.Vector3(0, 1, 0));

        const direction = new THREE.Vector3();
        if (forward) direction.add(cameraForward);
        if (backward) direction.sub(cameraForward);
        if (left) direction.sub(cameraRight);
        if (right) direction.add(cameraRight);

        if (direction.length() > 0) {
            direction.normalize();

            // Move
            const currentSpeed = run ? RUN_SPEED : SPEED;
            body.current.setLinvel({
                x: direction.x * currentSpeed,
                y: velocity.y,
                z: direction.z * currentSpeed
            }, true);

            // Rotate character to face movement direction
            const targetRotation = Math.atan2(direction.x, direction.z);
            const q = new THREE.Quaternion();
            q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), targetRotation);

            const currentRotation = body.current.rotation();
            const currentQ = new THREE.Quaternion(currentRotation.x, currentRotation.y, currentRotation.z, currentRotation.w);

            currentQ.slerp(q, delta * ROTATION_SPEED);
            body.current.setRotation(currentQ, true);

            // Auto-Adjust Camera
            // Only if moving and no mouse input for 1s
            // AND NOT moving backwards (prevents 180 spin)
            if (Date.now() - cameraState.current.lastMouseTime > 1000 && !backward) {
                const movementAngle = Math.atan2(direction.x, direction.z);

                // We want the camera to be behind the player, so target yaw is opposite to movement
                const targetYaw = movementAngle + Math.PI;

                // Shortest angle interpolation
                let angleDiff = targetYaw - cameraState.current.yaw;
                // Normalize to -PI to PI
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

                // Apply gentle rotation
                cameraState.current.yaw += angleDiff * delta * 2;
            }
        } else {
            body.current.setLinvel({ x: 0, y: velocity.y, z: 0 }, true);
        }

        // Jump
        if (jump && grounded.current) {
            body.current.applyImpulse({ x: 0, y: JUMP_FORCE, z: 0 }, true);
        }

        // Jetpack Flight
        const { hasJetpack, jetpackFuel, consumeFuel, setIsFlying, isPressingFly } = usePlayerStore.getState();
        const isFlying = (fly || isPressingFly) && hasJetpack && jetpackFuel > 0;

        if (isFlying) {
            // Apply upward force - Increased for speed
            body.current.applyImpulse({ x: 0, y: 1.2, z: 0 }, true);

            // Add damping to stabilize flight (X/Z only)
            // Do NOT override Y velocity here, as it cancels the impulse
            body.current.setLinvel({
                x: velocity.x * 0.98,
                y: body.current.linvel().y,
                z: velocity.z * 0.98
            }, true);

            // Consume fuel
            consumeFuel(0.03);
            setIsFlying(true);
        } else {
            setIsFlying(false);
        }

        // Calculate Camera Position
        const { yaw, pitch, distance } = cameraState.current;

        // Spherical to Cartesian
        const camX = bodyPos.x + distance * Math.sin(yaw) * Math.cos(pitch);
        const camY = Math.max(0.5, bodyPos.y + distance * Math.sin(pitch)); // Clamp Y to avoid going underground
        const camZ = bodyPos.z + distance * Math.cos(yaw) * Math.cos(pitch);

        const targetCameraPos = new THREE.Vector3(camX, camY, camZ);

        // Smooth camera look-at
        // Instead of looking directly at the body, we lerp the look-at target
        const lookAtTarget = new THREE.Vector3(bodyPos.x, bodyPos.y + 1, bodyPos.z);

        // Initialize currentLookAt if not present (using a ref stored on the component instance would be better, but for now we can attach it to cameraState)
        if (!cameraState.current.lookAt) {
            cameraState.current.lookAt = lookAtTarget.clone();
        }

        // Lerp the lookAt vector
        cameraState.current.lookAt.lerp(lookAtTarget, 0.1); // Smooth look-at

        // Smooth camera follow - Reduced lerp speed for smoother flight feel
        state.camera.position.lerp(targetCameraPos, isFlying ? 0.05 : 0.2); // Even smoother follow for flight
        state.camera.lookAt(cameraState.current.lookAt);
    });

    const hasJetpack = usePlayerStore((state) => state.hasJetpack);

    return (
        <RigidBody
            ref={body}
            colliders={false}
            enabledRotations={[false, false, false]}
            position={[0, 2, 0]}
            ccd={true} // Continuous Collision Detection to prevent tunneling
        >
            <CapsuleCollider args={[0.5, 0.5]} />
            <mesh castShadow>
                <capsuleGeometry args={[0.5, 1, 4, 8]} />
                <meshStandardMaterial color="cyan" />
            </mesh>

            {/* Visual Jetpack on back */}
            {hasJetpack && (
                <group position={[0, 0.2, -0.4]} rotation={[0, Math.PI, 0]} scale={0.8}>
                    <JetpackMesh />
                </group>
            )}
        </RigidBody>
    );
}
