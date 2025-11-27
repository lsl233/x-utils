import { describe, it, expect, vi } from 'vitest';
import { deepFilter } from '../../../src/deep';

describe('deepFilter', () => {
    it('should filter the tree based on the callback function', () => {
        const tree = [
            { id: 1, children: [{ id: 2 }, { id: 3 }] },
            { id: 4, children: [{ id: 5 }, { id: 6 }] },
        ];

        const filtered1 = deepFilter(tree, {
            callback: (item) => item.id === 3,
        });
        expect(filtered1).toEqual([
            { id: 1, children: [{ id: 3 }] },
        ]);

        const filtered2 = deepFilter(tree, {
            callback: (item) => item.id === 0,
        });
        expect(filtered2).toEqual([]);

        const filtered3 = deepFilter(tree, {
            callback: (item) => item.id === 4,
        });
        expect(filtered3).toEqual([{ id: 4, children: [{ id: 5 }, { id: 6 }] }]);
    });

    it('should filter the tree based on the callback function with childrenKey', () => {
        const tree = [
            { id: 1, items: [{ id: 2 }, { id: 3 }] },
            { id: 4, items: [{ id: 5 }, { id: 6 }] },
        ];

        const filtered1 = deepFilter(tree, {
            callback: (item) => item.id === 3,
            childrenKey: 'items',
        });
        expect(filtered1).toEqual([
            { id: 1, items: [{ id: 3 }] },
        ]);
    });

    it('should throw an error if callback is not a function', () => {
        const tree = [
            { id: 1, items: [{ id: 2 }, { id: 3 }] },
            { id: 4, items: [{ id: 5 }, { id: 6 }] },
        ];

        expect(() => deepFilter(tree, {
            // @ts-expect-error
            callback: 'not a function',
            childrenKey: 'items',
        })).toThrow('callback must be a function');
    });
});
