import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readStorage, useLocalStorage } from './useLocalStorage';

const parseNumber = (value: unknown): number | null => (typeof value === 'number' ? value : null);

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('readStorage', () => {
  it('returns the fallback when the key is missing', () => {
    expect(readStorage('count', 1, parseNumber)).toBe(1);
  });

  it('returns the parsed stored value', () => {
    window.localStorage.setItem('count', '42');
    expect(readStorage('count', 1, parseNumber)).toBe(42);
  });

  it('returns the fallback for broken JSON', () => {
    window.localStorage.setItem('count', '{oops');
    expect(readStorage('count', 1, parseNumber)).toBe(1);
  });

  it('returns the fallback when parse rejects the value', () => {
    window.localStorage.setItem('count', '"not a number"');
    expect(readStorage('count', 1, parseNumber)).toBe(1);
  });
});

describe('useLocalStorage', () => {
  it('writes the value on mount and after every change', () => {
    const { rerender } = renderHook(({ value }) => useLocalStorage('count', value), {
      initialProps: { value: 1 },
    });
    expect(window.localStorage.getItem('count')).toBe('1');

    rerender({ value: 2 });

    expect(window.localStorage.getItem('count')).toBe('2');
  });

  it('survives a throwing setItem and keeps the console clean', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const consoleError = vi.spyOn(console, 'error');
    const consoleWarn = vi.spyOn(console, 'warn');

    expect(() => renderHook(() => useLocalStorage('count', 1))).not.toThrow();
    expect(consoleError).not.toHaveBeenCalled();
    expect(consoleWarn).not.toHaveBeenCalled();
  });
});
