import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTimeStore } from '../../store/timeStore';
import { useWeatherStore, type WeatherType } from '../../store/weatherStore';

export const WeatherController = () => {
    const { timeOfDay } = useTimeStore();
    const { setWeather, currentWeather } = useWeatherStore();

    // Keep track of the last hour we checked for weather changes
    const lastCheckHour = useRef(Math.floor(timeOfDay));

    useFrame(() => {
        const currentHour = Math.floor(timeOfDay);

        // Check if 2 game hours (2 real minutes) have passed since last change
        // Handle wrap around (e.g. 23 -> 1 is 2 hours)
        let diff = currentHour - lastCheckHour.current;
        if (diff < 0) diff += 24;

        if (diff >= 2) {
            lastCheckHour.current = currentHour;

            // Guaranteed change
            const weathers: WeatherType[] = ['clear', 'rain', 'fog', 'snow'];
            // Ensure we pick a DIFFERENT weather
            const otherWeathers = weathers.filter(w => w !== currentWeather);
            const newWeather = otherWeathers[Math.floor(Math.random() * otherWeathers.length)];

            console.log(`Weather changing to ${newWeather}`);
            setWeather(newWeather);
        }
    });

    return null;
};
