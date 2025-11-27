import { describe, it, expect } from 'vitest';
import { getObjectValue } from '../../../src/object';

describe('getObjectValue', () => {
  it('should return the value of the specified path in the object', () => {
    const obj = { a: { b: { c: 123 } } };
    expect(getObjectValue(obj, 'a.b.c')).toBe(123);
  });

  it('should return the default value if the path does not exist', () => {
    const obj = { a: { b: { c: 123 } } };
    expect(getObjectValue(obj, 'a.b.d', 456)).toBe(456);
  });

  it('should return undefined if the path does not exist and no default value is provided', () => {
    const obj = { a: { b: { c: 123 } } };
    expect(getObjectValue(obj, 'a.b.d')).toBeUndefined();
  });

  it('should return the default value if the path does not exist', () => {
    const obj = { a: { b: { c: 123 } } };
    expect(getObjectValue(obj, 'a', 456)).toBe(obj.a);
  });

  it('should return the default value if the path does not exist', () => {
    const obj = { a: { b: { c: 123 } } };
    expect(getObjectValue(obj, 'a.b', 456)).toBe(obj.a.b);
  });
});