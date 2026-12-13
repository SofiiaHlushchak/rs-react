import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { isResultSaved, toSavedLocation } from './savedLocations';
import type { SearchResult } from './search';
import { CrashTestButton } from './components/CrashTestButton';
import { ErrorBoundary } from './components/ErrorBoundary';

export function App() {
  const { search, startSearch } = useWeatherSearch();
  const { locations, dispatch } = useSavedLocations();
  const isSaved = search.status === 'success' && isResultSaved(locations, search.result);

  function handleSave(result: SearchResult) {
    dispatch({ type: 'added', location: toSavedLocation(result) });
  }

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
          <ErrorBoundary label="Results">
            <SearchResults search={search} isSaved={isSaved} onSave={handleSave} />
            <CrashTestButton />
          </ErrorBoundary>
        </section>
        <section className="saved-area" aria-labelledby="saved-title">
          <h2 id="saved-title">Saved locations</h2>
          <ErrorBoundary label="Saved locations">
            <SavedLocations locations={locations} dispatch={dispatch} />
          </ErrorBoundary>
        </section>
      </main>
    </div>
  );
}
