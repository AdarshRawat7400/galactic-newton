import * as THREE from 'three';

// Mutable reference to share player position between R3F and DOM UI
// avoiding React state updates for 60fps performance
export const playerPositionRef = new THREE.Vector3(0, 0, 0);
