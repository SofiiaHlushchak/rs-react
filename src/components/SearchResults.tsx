import type { SearchState } from '../search';
import { WeatherCard } from './WeatherCard';

export function SearchResults({ search }: { search: SearchState }) {
  switch (search.status) {
    case 'idle':
      return <p>Search for a city to see the weather.</p>;
    case 'loading':
      return <output>Loading weather…</output>;
    case 'error':
      return <p role="alert">{search.message}</p>;
    case 'success':
      return (
        <WeatherCard
          name={search.result.place.name}
          units={search.result.units}
          weather={search.result.weather}
        />
      );
  }
}
