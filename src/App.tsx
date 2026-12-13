import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';

interface SearchQuery {
  city: string;
  units: Units;
  requestId: number;
}

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);

  function handleSearch(city: string, units: Units) {
    setQuery((prev) => ({
      city,
      units,
      requestId: (prev?.requestId ?? 0) + 1,
    }));
  }

  return (
    <div className="app">
      <header>
        <h1>Weather Dashboard</h1>
      </header>

      <main className="layout">
        <section className="search-area" aria-labelledby="search-title">
          <h2 id="search-title">Search</h2>
          <SearchBar onSearch={handleSearch} />
        </section>

        <section className="results-area" aria-labelledby="results-title">
          <h2 id="results-title">Results</h2>
          <p>
            {query
              ? `Last search: ${query.city} (${query.units})`
              : 'Search for a city to see the weather.'}
          </p>
        </section>
      </main>
    </div>
  );
}
