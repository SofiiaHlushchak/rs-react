import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CrashTestButton } from './CrashTestButton';
import { ErrorBoundary } from './ErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderBoundary() {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <ErrorBoundary label="Results">
      <CrashTestButton />
    </ErrorBoundary>,
  );
  return { consoleError, user: userEvent.setup() };
}

describe('ErrorBoundary', () => {
  it('renders children when nothing throws', () => {
    renderBoundary();
    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the fallback and logs the error with its label', async () => {
    const { consoleError, user } = renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong in Results.');
    expect(consoleError).toHaveBeenCalledWith(
      '[ErrorBoundary: Results]',
      expect.objectContaining({
        message: 'Test error from the Error Boundary demo button',
      }),
      expect.anything(),
    );
  });

  it('"Try again" renders a fresh child that works again', async () => {
    const { user } = renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
  });
});
