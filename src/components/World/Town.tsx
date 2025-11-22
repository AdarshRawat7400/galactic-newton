import { useMemo } from 'react';
import { RigidBody } from '@react-three/rapier';

import { Ghost } from './Ghost';
import { Building } from './Building';
import { StreetLamp } from './StreetLamp';
import { FloodLight } from './FloodLight';
import { Tree } from './Tree';
import { Park } from './Park';
import { Car } from './Car';
import { TrafficLight } from './TrafficLight';
import { Hydrant } from './Hydrant';
import { TrashCan } from './TrashCan';
import { NPC } from './NPC';
import { Dome } from './Dome';
import { Boundaries } from './Boundaries';
import { JetpackItem } from './JetpackItem';
import { Billboard } from './Billboard';
import { VideoBillboard } from './VideoBillboard';
import { CageDome } from './CageDome';
import { RoadMarkings } from './RoadMarkings';

export function Town() {
    console.log("Town rendering...");

    // City Layout Configuration
    const gridSize = 10; // Reduced from 12 to 10 for performance
    const blockSize = 25;
    const roadWidth = 10;
    const buildingArea = blockSize - roadWidth;
    const mapRadius = 120;

    // Randomized Traffic Density (Reduced to 20% to 50%)
    const trafficDensity = useMemo(() => 0.2 + Math.random() * 0.3, []);

    // Memoize city elements generation to prevent re-calculation
    const cityElements = useMemo(() => {
        const elements = [];
        for (let x = -gridSize / 2; x < gridSize / 2; x++) {
            for (let z = -gridSize / 2; z < gridSize / 2; z++) {
                const xPos = x * blockSize;
                const zPos = z * blockSize;

                // Check if within circular map radius
                const dist = Math.sqrt(xPos * xPos + zPos * zPos);
                if (dist > mapRadius) continue;

                // 1. Sidewalk (Base for building)
                elements.push(
                    <mesh key={`sidewalk-${x}-${z}`} position={[xPos, 0.1, zPos]} receiveShadow>
                        <boxGeometry args={[buildingArea, 0.2, buildingArea]} />
                        <meshStandardMaterial color="#555" />
                    </mesh>
                );

                // 2. Building (on top of sidewalk)
                if (x !== 0 || z !== 0) {
                    const rand = Math.random();
                    const isParkLocation = (x === 2 && z === 2) || (x === -2 && z === -2);

                    if (isParkLocation || rand > 0.8) {
                        elements.push(
                            <Park
                                key={`park-${x}-${z}`}
                                position={[xPos, 0, zPos]}
                                size={[buildingArea, 1, buildingArea]}
                            />
                        );
                    }
                    else if (rand > 0.3) {
                        const height = Math.random() * 20 + 8;
                        const width = buildingArea - 2;
                        const depth = buildingArea - 2;
                        const colors = ['#A0522D', '#708090', '#556B2F', '#8B4513', '#4682B4', '#CD853F', '#333'];
                        const color = colors[Math.floor(Math.random() * colors.length)];

                        elements.push(
                            <Building
                                key={`b-${x}-${z}`}
                                position={[xPos, height / 2 + 0.2, zPos]}
                                size={[width, height, depth]}
                                color={color}
                            />
                        );
                    } else {
                        if (Math.random() > 0.5) {
                            elements.push(<Tree key={`tree-${x}-${z}`} position={[xPos, 0, zPos]} />);
                        }
                    }
                }

                // 3. Street Props (Reduced Density)
                const cornerOffset = buildingArea / 2 - 0.5;

                // Street Lamps - Only 1 per block randomly, and only 50% chance
                if (Math.random() > 0.5) {
                    const corner = Math.random() > 0.5 ? 1 : -1;
                    elements.push(<StreetLamp key={`lamp-${x}-${z}`} position={[xPos + corner * cornerOffset, 0, zPos + corner * cornerOffset]} />);
                }

                // Hydrants & Trash Cans - Very low chance
                if (Math.random() > 0.98) {
                    elements.push(<Hydrant key={`hydrant-${x}-${z}`} position={[xPos + cornerOffset, 0.2, zPos - cornerOffset + 2]} />);
                }
                if (Math.random() > 0.98) {
                    elements.push(<TrashCan key={`trash-${x}-${z}`} position={[xPos - cornerOffset, 0.5, zPos + cornerOffset - 2]} />);
                }

                // 4. Traffic (No Road Markings for Performance)

                // Horizontal Cars
                if (Math.sqrt(xPos * xPos + (zPos + blockSize / 2) * (zPos + blockSize / 2)) < mapRadius) {
                    if (Math.random() < trafficDensity) {
                        const speed = (Math.random() * 5 + 5) * (Math.random() > 0.5 ? 1 : -1);
                        const type = Math.random() > 0.8 ? 'truck' : (Math.random() > 0.5 ? 'suv' : 'sedan');
                        const color = '#' + Math.floor(Math.random() * 16777215).toString(16);
                        const laneOffset = speed > 0 ? 2.5 : -2.5;

                        elements.push(
                            <Car
                                key={`car-h-${x}-${z}`}
                                position={[xPos, 0.05, zPos + blockSize / 2 + laneOffset]}
                                rotation={[0, speed > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                                speed={Math.abs(speed)}
                                type={type as any}
                                color={color}
                            />
                        );
                    }
                }

                // Vertical Cars
                if (Math.sqrt((xPos + blockSize / 2) * (xPos + blockSize / 2) + zPos * zPos) < mapRadius) {
                    if (Math.random() < trafficDensity) {
                        const speed = (Math.random() * 5 + 5) * (Math.random() > 0.5 ? 1 : -1);
                        const type = Math.random() > 0.8 ? 'truck' : (Math.random() > 0.5 ? 'suv' : 'sedan');
                        const color = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
                        const laneOffset = speed > 0 ? -2.5 : 2.5;

                        elements.push(
                            <Car
                                key={`car-v-${x}-${z}`}
                                position={[xPos + blockSize / 2 + laneOffset, 0.05, zPos]}
                                rotation={[0, speed > 0 ? 0 : Math.PI, 0]}
                                speed={Math.abs(speed)}
                                type={type as any}
                                color={color}
                            />
                        );
                    }
                }

                // 5. Intersections (Traffic Lights) - Reduced chance
                if (Math.random() > 0.7) {
                    elements.push(
                        <TrafficLight
                            key={`light-${x}-${z}`}
                            position={[xPos + buildingArea / 2, 0, zPos + buildingArea / 2]}
                            rotation={[0, -Math.PI / 4, 0]}
                        />
                    );
                }

                // 6. FloodLights - Sparse
                if (Math.abs(x) % 4 === 1 && Math.abs(z) % 4 === 1) {
                    elements.push(
                        <FloodLight
                            key={`flood-${x}-${z}`}
                            position={[xPos + buildingArea / 2, 0, zPos + buildingArea / 2]}
                        />
                    );
                }
            }
        }
        return elements;
    }, [gridSize, trafficDensity]);

    // Generate NPCs
    const npcs = useMemo(() => {
        const items: React.JSX.Element[] = [];
        for (let i = 0; i < 50; i++) {
            // Random position (avoiding center 0,0 slightly)
            const x = (Math.random() - 0.5) * (gridSize * blockSize * 0.8);
            const z = (Math.random() - 0.5) * (gridSize * blockSize * 0.8);

            items.push(
                <NPC
                    key={`npc-${i}`}
                    position={[x, 0.5, z]}
                    color={`hsl(${Math.random() * 360}, 50%, 50%)`}
                />
            );
        }
        return items;
    }, [gridSize]);

    // Generate Billboards (At least 25)
    const billboards = useMemo(() => {
        const items: React.JSX.Element[] = [];
        const count = 30;
        const radius = 115;

        // Image names that we successfully copied
        const imageNames = [
            'billboard2.png',
            'billboard4.gif', 'billboard5.gif', 'billboard6.jpg', 'billboard7.jpg'
        ];

        let attempts = 0;
        while (items.length < count && attempts < 200) {
            attempts++;

            // Random position within the circle
            const angle = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()) * radius;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;

            // Avoid center area (spawn)
            if (Math.abs(x) < 15 && Math.abs(z) < 15) continue;

            // Snap to grid check to avoid roads
            const nearestBlockX = Math.round(x / blockSize) * blockSize;
            const nearestBlockZ = Math.round(z / blockSize) * blockSize;

            const distX = Math.abs(x - nearestBlockX);
            const distZ = Math.abs(z - nearestBlockZ);

            // Safe zone is on the sidewalk rim
            // Building is approx 13x13 (dist < 6.5)
            // Sidewalk is 15x15 (dist < 7.5)
            // We want to be ON the sidewalk but OUTSIDE the building.
            // So max(distX, distZ) should be between 6.5 and 7.5

            const maxDist = Math.max(distX, distZ);

            if (maxDist < 6.8 || maxDist > 7.8) continue; // Must be on the edge

            // Face towards the center roughly, or random
            const rotY = Math.atan2(-x, -z);

            const img = `/textures/billboards/${imageNames[Math.floor(Math.random() * imageNames.length)]}`;

            items.push(
                <Billboard
                    key={`billboard-${items.length}`}
                    position={[x, 0, z]}
                    rotation={[0, rotY + (Math.random() * 0.5 - 0.25), 0]}
                    imageUrl={img}
                />
            );
        }
        return items;
    }, []);

    return (
        <group>
            {/* Ground = Asphalt */}
            <RigidBody type="fixed" colliders="trimesh" friction={2}>
                <mesh position={[0, -1, 0]} receiveShadow>
                    <cylinderGeometry args={[140, 140, 2, 64]} /> {/* Radius 140, Height 2 */}
                    <meshStandardMaterial color="#1a1a1a" /> {/* Dark Asphalt */}
                </mesh>
            </RigidBody>

            {/* City Elements (Buildings, Sidewalks, Markings) */}
            {cityElements}

            {/* Road Markings */}
            <RoadMarkings />

            {/* NPCs */}
            {npcs}

            {/* Billboards */}
            {billboards}

            {/* Central Video Billboard */}
            <VideoBillboard position={[0, 0, -30]} rotation={[0, 0, 0]} scale={2} />

            {/* Ghosts */}
            <Ghost position={[10, 1, 10]} />
            <Ghost position={[-20, 1, -15]} />
            <Ghost position={[35, 1, 5]} />
            <Ghost position={[35, 1, 5]} />

            {/* World Boundaries & Dome */}
            <Boundaries />
            <Dome />

            {/* Birdcage Boundary */}
            <CageDome />

            {/* Jetpack Pickup - Near spawn for easy access */}
            <JetpackItem position={[5, 1, 5]} />
        </group>
    );
}
