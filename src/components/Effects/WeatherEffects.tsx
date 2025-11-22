import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cloud } from '@react-three/drei';
import { useWeatherStore } from '../../store/weatherStore';
import * as THREE from 'three';

export const WeatherEffects = () => {
    console.log("WeatherEffects mounted");
    const currentWeather = useWeatherStore((state) => state.currentWeather);

    // Rain system
    const rainCount = 5000;
    const rainGeo = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = [];
        for (let i = 0; i < rainCount; i++) {
            positions.push(
                (Math.random() - 0.5) * 100, // x
                Math.random() * 40,          // y
                (Math.random() - 0.5) * 100  // z
            );
        }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        return geo;
    }, []);

    const rainMat = useMemo(() => new THREE.PointsMaterial({
        color: 0xaaaaaa,
        size: 0.15,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false // Prevent occlusion issues with HTML overlay
    }), []);

    // Snow system
    const snowCount = 5000;
    const snowGeo = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = [];
        for (let i = 0; i < snowCount; i++) {
            positions.push(
                (Math.random() - 0.5) * 100, // x
                Math.random() * 40,          // y
                (Math.random() - 0.5) * 100  // z
            );
        }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        return geo;
    }, []);

    const snowMat = useMemo(() => new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.2,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false // Prevent occlusion issues with HTML overlay
    }), []);

    // Particle System Refs
    const rainSystem = useRef<THREE.Points>(null);
    const snowSystem = useRef<THREE.Points>(null);

    // Audio refs
    const rainAudioRef = useRef<HTMLAudioElement | null>(null);
    const thunderAudioRef = useRef<HTMLAudioElement | null>(null);

    // Thunder flash
    const [flashIntensity, setFlashIntensity] = useState(0);

    useEffect(() => {
        // Initialize Audio
        rainAudioRef.current = new Audio('/sounds/rain_loop.wav');
        rainAudioRef.current.loop = true;
        rainAudioRef.current.volume = 0.5;

        thunderAudioRef.current = new Audio('/sounds/thunder.wav');
        thunderAudioRef.current.volume = 0.8;

        return () => {
            if (rainAudioRef.current) {
                rainAudioRef.current.pause();
                rainAudioRef.current = null;
            }
            if (thunderAudioRef.current) {
                thunderAudioRef.current.pause();
                thunderAudioRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (currentWeather === 'rain') {
            rainAudioRef.current?.play().catch(e => console.error("Rain audio failed:", e));
        } else {
            rainAudioRef.current?.pause();
        }
    }, [currentWeather]);

    useFrame((_, delta) => {
        // Rain Animation
        if (currentWeather === 'rain' && rainSystem.current) {
            const positions = rainSystem.current.geometry.attributes.position.array as Float32Array;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] -= 25 * delta; // Faster fall speed for rain
                if (positions[i] < 0) {
                    positions[i] = 40 + Math.random() * 20; // Reset to random height to prevent batching
                }
            }
            rainSystem.current.geometry.attributes.position.needsUpdate = true;

            // Random thunder
            if (Math.random() > 0.997) { // Approx every 5-10 seconds at 60fps
                if (thunderAudioRef.current) {
                    thunderAudioRef.current.currentTime = 0;
                    thunderAudioRef.current.play().catch(e => console.error("Thunder audio failed:", e));
                    setFlashIntensity(10); // Flash!
                }
            }
        }

        // Snow Animation
        if (currentWeather === 'snow' && snowSystem.current) {
            const positions = snowSystem.current.geometry.attributes.position.array as Float32Array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] -= 2 * delta; // Slow fall speed for snow
                positions[i] += Math.sin(Date.now() * 0.001 + i) * 0.02; // Gentle drift X
                positions[i + 2] += Math.cos(Date.now() * 0.001 + i) * 0.02; // Gentle drift Z

                if (positions[i + 1] < 0) {
                    positions[i + 1] = 40; // Reset to top
                }
            }
            snowSystem.current.geometry.attributes.position.needsUpdate = true;
        }

        // Decay flash
        if (flashIntensity > 0) {
            setFlashIntensity(prev => Math.max(0, prev - 0.5));
        }
    });

    // Cloud Configuration based on weather
    const cloudConfig = useMemo(() => {
        switch (currentWeather) {
            case 'rain':
                return { opacity: 0.8, color: '#444444', segments: 80, speed: 0.8, width: 160, depth: 40 }; // Massive storm clouds
            case 'snow':
                return { opacity: 0.7, color: '#eeeeee', segments: 60, speed: 0.2, width: 120, depth: 30 }; // Massive snow clouds
            case 'fog':
                return { opacity: 0.5, color: '#aaaaaa', segments: 50, speed: 0.1, width: 120, depth: 20 }; // Thick fog
            case 'clear':
            default:
                return { opacity: 0.3, color: '#ffffff', segments: 40, speed: 0.1, width: 100, depth: 20 }; // Large puffy clouds
        }
    }, [currentWeather]);

    return (
        <>
            {/* Persistent Clouds with dynamic properties */}
            {/* Layer 1: Main Cloud Layer */}
            <group raycast={() => null}>
                <Cloud
                    opacity={cloudConfig.opacity}
                    speed={cloudConfig.speed}
                    segments={cloudConfig.segments}
                    color={cloudConfig.color}
                    position={[0, 40, 0]} // Raised position slightly
                    bounds={[400, 80, 400]} // Massive bounds
                />
                {/* Layer 2: Higher, slower clouds for depth */}
                <Cloud
                    opacity={cloudConfig.opacity * 0.5}
                    speed={cloudConfig.speed * 0.5}
                    segments={cloudConfig.segments}
                    color={cloudConfig.color}
                    position={[40, 60, -40]}
                    bounds={[500, 100, 500]}
                />
                {/* Layer 3: Lower, faster clouds for density */}
                <Cloud
                    opacity={cloudConfig.opacity * 0.3}
                    speed={cloudConfig.speed * 1.2}
                    segments={Math.floor(cloudConfig.segments * 0.5)}
                    color={cloudConfig.color}
                    position={[-40, 25, 40]}
                    bounds={[300, 40, 300]}
                />
            </group>

            {currentWeather === 'rain' && (
                <>
                    <points ref={rainSystem} geometry={rainGeo} material={rainMat} raycast={() => null} />
                    <ambientLight intensity={flashIntensity} color="#aaddff" />
                </>
            )}
            {currentWeather === 'snow' && <points ref={snowSystem} geometry={snowGeo} material={snowMat} raycast={() => null} />}
        </>
    );
};
