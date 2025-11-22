import { useMemo } from 'react';
import * as THREE from 'three';

export function RoadMarkings() {
    const gridSize = 10;
    const blockSize = 25;
    const mapRadius = 120;
    const dashLength = 2;
    const dashGap = 2;
    const roadOffset = blockSize / 2;

    const markings = useMemo(() => {
        const items = [];
        const material = new THREE.MeshBasicMaterial({ color: '#FFFFFF', opacity: 0.8, transparent: true });
        const geometry = new THREE.PlaneGeometry(0.3, dashLength); // Vertical dash by default

        // Generate Vertical Road Lines (along Z axis, varying X)
        for (let x = -gridSize / 2; x < gridSize / 2; x++) {
            const roadX = x * blockSize + roadOffset;

            // Check if this road is within map radius roughly
            if (Math.abs(roadX) > mapRadius) continue;

            // Iterate along the road to place dashes
            for (let z = -mapRadius; z < mapRadius; z += (dashLength + dashGap)) {
                // Check if point is within circle
                if (Math.sqrt(roadX * roadX + z * z) < mapRadius) {
                    items.push(
                        <mesh
                            key={`v-${roadX}-${z}`}
                            position={[roadX, 0.02, z]}
                            rotation={[-Math.PI / 2, 0, 0]}
                            geometry={geometry}
                            material={material}
                        />
                    );
                }
            }
        }

        // Generate Horizontal Road Lines (along X axis, varying Z)
        for (let z = -gridSize / 2; z < gridSize / 2; z++) {
            const roadZ = z * blockSize + roadOffset;

            if (Math.abs(roadZ) > mapRadius) continue;

            for (let x = -mapRadius; x < mapRadius; x += (dashLength + dashGap)) {
                if (Math.sqrt(x * x + roadZ * roadZ) < mapRadius) {
                    items.push(
                        <mesh
                            key={`h-${x}-${roadZ}`}
                            position={[x, 0.02, roadZ]}
                            rotation={[-Math.PI / 2, 0, Math.PI / 2]}
                            geometry={geometry}
                            material={material}
                        />
                    );
                }
            }
        }

        return items;
    }, []);

    return <group>{markings}</group>;
}
