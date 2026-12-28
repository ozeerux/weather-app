import { fetchForecast, type Forecast, type Place } from '../weather';
import { fetchStation } from './station';
/** The forecast, plus what the nearest airport really measured. */
export async function fetchNow(p: Place): Promise<Forecast> { const f = await fetchForecast(p); return { ...f, station: await fetchStation(p, f.elevation) }; }
