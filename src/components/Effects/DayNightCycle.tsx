import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Sky } from '@react-three/drei';
import { useTimeStore } from '../../store/timeStore';
import { useWeatherStore } from '../../store/weatherStore';
import * as THREE from 'three';

// Helper component to animate fog color
const FogController = ({ timeOfDay, isNight }: { timeOfDay: number, isNight: boolean }) => {
    const fogRef = useRef<THREE.Fog>(null);

    useFrame(() => {
        if (!fogRef.current) return;

        // Calculate interpolation factor
        // 6am (6) -> 0 (Day start)
        // 6pm (18) -> 1 (Night start)
        // We want a transition around 6am and 6pm.
        // Let's say transition happens over 2 hours (5-7)

        let targetColor = new THREE.Color('#87CEEB'); // Day
        if (isNight) {
            targetColor.set('#050510'); // Night
        }

        // Smooth transition at dusk/dawn
        // Dusk: 17-19 (5pm-7pm)
        if (timeOfDay >= 17 && timeOfDay <= 19) {
            const t = (timeOfDay - 17) / 2; // 0 to 1
            targetColor.set('#87CEEB').lerp(new THREE.Color('#050510'), t);
        }
        // Dawn: 5-7 (5am-7am)
        else if (timeOfDay >= 5 && timeOfDay <= 7) {
            const t = (timeOfDay - 5) / 2; // 0 to 1
            targetColor.set('#050510').lerp(new THREE.Color('#87CEEB'), t);
        }

        fogRef.current.color.lerp(targetColor, 0.05); // Smooth lerp every frame
    });

    return <fog ref={fogRef} attach="fog" args={['#87CEEB', 60, 250]} />;
};

export const DayNightCycle = () => {
    const { timeOfDay, updateTime } = useTimeStore();
    const { currentWeather } = useWeatherStore();

    const sunRef = useRef<THREE.DirectionalLight>(null);
    const ambientRef = useRef<THREE.AmbientLight>(null);

    useFrame((_, delta) => {
        updateTime(delta);

        // Calculate sun position
        // 6am = 0, 12pm = PI/2, 6pm = PI, 12am = 3PI/2
        // Map 0-24 to 0-2PI, offset by -PI/2 to start at bottom?
        // Let's say 6am (6) is sunrise (horizon).
        // Angle = ((timeOfDay - 6) / 24) * Math.PI * 2
        const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
        const sunX = Math.cos(angle) * 100;
        const sunY = Math.sin(angle) * 100;
        const sunZ = 0; // Keep it simple for now

        if (sunRef.current) {
            sunRef.current.position.set(sunX, sunY, sunZ);

            // Intensity based on height (day vs night)
            // Max intensity at noon (Y=100), 0 at horizon
            const intensity = Math.max(0, Math.sin(angle));
            sunRef.current.intensity = intensity * 1.5; // Reduced from 2 to 1.5

            // Color shift? (Reddish at sunrise/sunset)
            // Simple white for now
        }

        if (ambientRef.current) {
            // Night ambient is low, day is high
            const isNight = timeOfDay < 6 || timeOfDay > 18;
            let targetIntensity = isNight ? 0.1 : 0.4; // Reduced day ambient from 0.5 to 0.4

            // Weather adjustments
            if (currentWeather === 'rain') {
                targetIntensity *= 0.5; // Darker during rain
            } else if (currentWeather === 'fog') {
                targetIntensity *= 0.6; // Slightly darker
            } else if (currentWeather === 'snow') {
                targetIntensity *= 0.8; // Snow is brighter due to reflection
            }

            // Smooth transition could be added here, but direct set is fine for now
            ambientRef.current.intensity = targetIntensity;
        }
    });

    const isNight = timeOfDay < 6 || timeOfDay > 18;

    return (
        <>
            <ambientLight ref={ambientRef} intensity={0.5} />
            <directionalLight
                ref={sunRef}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-50}
                shadow-camera-right={50}
                shadow-camera-top={50}
                shadow-camera-bottom={-50}
            />

            {/* Sky / Stars */}
            {!isNight && <Sky sunPosition={[Math.cos(((timeOfDay - 6) / 24) * Math.PI * 2) * 100, Math.sin(((timeOfDay - 6) / 24) * Math.PI * 2) * 100, 0]} />}
            {isNight && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}

            {/* Fog - Dynamic based on weather and time */}
            {currentWeather === 'fog' ? (
                <fog attach="fog" args={['#cccccc', 5, 20]} />
            ) : currentWeather === 'snow' ? (
                <fog attach="fog" args={[isNight ? '#111122' : '#eef', 20, 90]} /> // Darker at night, less dense
            ) : (
                // Smooth transition for fog color
                // Day: #87CEEB, Night: #050510
                // We can use a simple lerp based on sun angle or time
                <FogController timeOfDay={timeOfDay} isNight={isNight} />
            )}
        </>
    );
};
