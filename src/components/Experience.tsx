import { Physics } from '@react-three/rapier';
import { DayNightCycle } from './Effects/DayNightCycle';
import { WeatherEffects } from './Effects/WeatherEffects';
import { WeatherController } from './Effects/WeatherController';
import { Player } from './Player';
import { Town } from './World/Town';

export function Experience() {
    return (
        <>
            <DayNightCycle />
            <WeatherEffects />
            <WeatherController />

            <Physics>
                <Player />
                <Town />
            </Physics>
        </>
    );
}
