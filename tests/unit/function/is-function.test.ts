import { describe, it, expect } from 'vitest';
import { isFunction } from '../../../src/function';

describe('isFunction', () => {
    it('should return true if the value is a function', () => {
        expect(isFunction(() => {})).toBe(true);
    });

    it('should return false if the value is not a function', () => {
        expect(isFunction('not a function')).toBe(false);
    });
})

