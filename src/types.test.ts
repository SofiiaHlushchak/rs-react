import { describe, expect, it } from 'vitest';
import { isUnits } from './types';

describe('isUnits', () => {
  it('accepts valid units', () => {
    expect(isUnits('metric')).toBe(true);
    expect(isUnits('imperial')).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isUnits('kelvin')).toBe(false);
    expect(isUnits('')).toBe(false);
  });
});
