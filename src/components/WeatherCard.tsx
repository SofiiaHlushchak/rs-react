import type { Weather } from '../api';
import { formatTemperature } from '../format';
import type { Units } from '../types';

export interface WeatherCardProps {
  name: string;
  units: Units;
  weather: Weather;
}

export function WeatherCard({ name, units, weather }: WeatherCardProps) {
  return (
    <article className="weather-card">
      <h3>{name}</h3>
      <p className="weather-card__temp">{formatTemperature(weather.tempC, units)}</p>
      <p>Weather code: {weather.code}</p>
    </article>
  );
}
