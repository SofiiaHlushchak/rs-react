import { useEffect, useState } from 'react';
import { runSearch, type SearchState } from '../search';
import type { Units } from '../types';

interface SearchQuery {
  city: string;
  units: Units;
  requestId: number;
}

export function useWeatherSearch() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });

  useEffect(() => {
    const controller = new AbortController();
    if (query !== null) {
      runSearch(query.city, query.units, controller.signal).then((next) => {
        if (!controller.signal.aborted) setSearch(next);
      });
    }
    return () => controller.abort();
  }, [query]);

  function startSearch(city: string, units: Units) {
    setSearch({ status: 'loading' });
    setQuery((prev) => ({
      city,
      units,
      requestId: (prev?.requestId ?? 0) + 1,
    }));
  }

  return { search, startSearch };
}
