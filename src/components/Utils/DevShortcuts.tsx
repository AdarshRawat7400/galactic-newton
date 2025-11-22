import { useEffect } from 'react';
import { useTimeStore } from '../../store/timeStore';
import { useWeatherStore, type WeatherType } from '../../store/weatherStore';

export const DevShortcuts = () => {
    const { setTime } = useTimeStore();
    const { setWeather } = useWeatherStore();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // We only care if Shift is pressed
            if (!e.shiftKey) return;

            // Note: e.key will be the character produced.
            // Shift + ] -> }
            // Shift + [ -> {
            // Shift + \ -> |

            switch (e.key) {
                case '}':
                    // Fast forward 1 hour
                    setTime((useTimeStore.getState().timeOfDay + 1) % 24);
                    console.log('Time forwarded 1 hour');
                    break;
                case '{':
                    // Rewind 1 hour
                    let newTime = useTimeStore.getState().timeOfDay - 1;
                    if (newTime < 0) newTime += 24;
                    setTime(newTime);
                    console.log('Time rewound 1 hour');
                    break;
                case '|':
                    // Cycle weather
                    const weathers: WeatherType[] = ['clear', 'rain', 'fog'];
                    const currentIndex = weathers.indexOf(useWeatherStore.getState().currentWeather);
                    const nextIndex = (currentIndex + 1) % weathers.length;
                    setWeather(weathers[nextIndex]);
                    console.log(`Weather switched to ${weathers[nextIndex]}`);
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []); // Empty dependency array since we use getState() for current values to avoid re-binding

    return null;
};
