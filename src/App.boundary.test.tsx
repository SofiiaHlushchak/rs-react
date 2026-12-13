import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('App: error boundaries', () => {
  it('a crash in results keeps the search input and saved list alive', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('City'), 'Kyiv');
    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    const results = within(screen.getByRole('region', { name: 'Results' }));
    expect(results.getByRole('alert')).toHaveTextContent('Something went wrong in Results.');
    expect(screen.getByLabelText('City')).toHaveValue('Kyiv');
    const saved = within(screen.getByRole('region', { name: 'Saved locations' }));
    expect(saved.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});
