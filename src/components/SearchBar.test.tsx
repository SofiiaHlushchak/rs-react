import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SearchBar, type SearchBarProps } from './SearchBar';

afterEach(cleanup);

function setup() {
  const onSearch = vi.fn<SearchBarProps['onSearch']>();
  const user = userEvent.setup();
  render(<SearchBar onSearch={onSearch} />);
  return {
    onSearch,
    user,
    cityInput: screen.getByLabelText('City'),
    unitsSelect: screen.getByLabelText('Units'),
    submitButton: screen.getByRole('button', { name: 'Search' }),
  };
}

describe('SearchBar: submitting', () => {
  it('submits the trimmed city with metric units on Enter', async () => {
    const { onSearch, user, cityInput } = setup();

    await user.type(cityInput, '  Kyiv  {Enter}');

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('Kyiv', 'metric');
  });

  it('submits the selected imperial units on click', async () => {
    const { onSearch, user, cityInput, unitsSelect, submitButton } = setup();

    await user.type(cityInput, 'Lviv');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(submitButton);

    expect(onSearch).toHaveBeenCalledWith('Lviv', 'imperial');
  });
});

describe('SearchBar: validation', () => {
  it('shows an error and does not search when the city is only spaces', async () => {
    const { onSearch, user, cityInput, submitButton } = setup();

    await user.type(cityInput, '   ');
    await user.click(submitButton);

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe('Please enter a city name.');
    expect(cityInput.getAttribute('aria-invalid')).toBe('true');
    expect(cityInput.getAttribute('aria-describedby')).toBe('city-error');
  });

  it('clears the error as soon as the user types', async () => {
    const { user, cityInput, submitButton } = setup();

    await user.click(submitButton);
    await user.type(cityInput, 'K');

    expect(screen.queryByRole('alert')).toBeNull();
    expect(cityInput.getAttribute('aria-invalid')).toBe('false');
  });
});
