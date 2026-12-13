import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Units, Weather } from '../types';

export function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

export function weatherWith(tempC: number): Weather {
  return { tempC, code: 3, fetchedAt: 1 };
}

export async function searchFor(city: string, units: Units = 'metric') {
  const user = userEvent.setup();
  const cityInput = screen.getByLabelText('City');
  await user.clear(cityInput);
  await user.type(cityInput, city);
  await user.selectOptions(screen.getByLabelText('Units'), units);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}
