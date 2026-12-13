import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { search, startSearch } = useWeatherSearch();

  return (
    <div className="app">
      <header>
        <h1>Weather Dashboard</h1>
      </header>

      <main className="layout">
        <section className="search-area" aria-labelledby="search-title">
          <h2 id="search-title">Search</h2>
          <SearchBar onSearch={startSearch} />
        </section>

        <section className="results-area" aria-labelledby="results-title">
          <h2 id="results-title">Results</h2>
          <SearchResults search={search} />
        </section>
      </main>
    </div>
  );
}
