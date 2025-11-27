import { describe, it, expect, vi } from 'vitest';
import { deepLoop } from '../../../src/deep';
import { tree } from './test-data';


describe('deepLoop', () => {
  it('should traverse all items in the tree', () => {
    const callback = vi.fn();
    deepLoop(tree, { callback });

    expect(callback).toHaveBeenCalledTimes(5);
    expect(callback).toHaveBeenCalledWith(tree[0], 0, null);
    expect(callback).toHaveBeenCalledWith(tree[0].children[0], 1, tree[0]);
    // @ts-ignore
    expect(callback).toHaveBeenCalledWith(tree[0].children[0].children[0], 2, tree[0].children[0]);
    expect(callback).toHaveBeenCalledWith(tree[0].children[1], 1, tree[0]);
    expect(callback).toHaveBeenCalledWith(tree[1], 0, null);
  });

  it('should throw an error if callback is not a function', () => {
    // @ts-ignore
    const tree = [];
    // @ts-ignore
    expect(() => deepLoop(tree)).toThrow('callback is required and must be a function');
  });

  it('should throw an error if target is not an array', () => {
    const callback = vi.fn();
    // @ts-ignore
    expect(() => deepLoop(null, { callback })).toThrow('target is required and must be an array');
  });

  // 测试 stopWhen 选项
  it('should stop traversal when stopWhen returns true', () => {
    const callback = vi.fn();
    deepLoop(tree, {
      callback,
      stopWhen: (item) => item.id === 4
    });
    expect(callback).toHaveBeenCalledTimes(4);
  });
});