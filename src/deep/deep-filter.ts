import { isArray } from "../array";
import { isFunction } from "../function";

interface TreeNode {
  [key: string]: any;
}

export interface DeepFilterOptions<T extends TreeNode> {
  callback: (item: T, depth: number, parent?: T) => boolean;
  keyWord?: keyof T;
  childrenKey?: keyof T;
}

export function deepFilter<T extends TreeNode>(
  target: T[],
  options: DeepFilterOptions<T> = { callback: () => false }
) {
  const {
    callback,
    childrenKey = 'children',
  } = options;

  if (!isFunction(callback)) {
    throw new Error('callback must be a function');
  }

  function filterTree(items: T[], depth = 0, parent?: T): T[] {
    const result: T[] = [];
    
    for (const item of items) {
      const children = item[childrenKey] as T[] | undefined;
      let filteredChildren: T[] | undefined;
      
      // 判断当前节点是否应该保留
      const shouldKeep = callback(item, depth, parent);
      
      // 如果有子节点
      if (children && isArray(children)) {
        // 如果当前节点匹配，则保留所有子节点，不再过滤
        if (shouldKeep) {
          filteredChildren = children;
        } else {
          // 否则递归过滤子节点
          filteredChildren = filterTree(children, depth + 1, item);
        }
      }
      
      // 如果当前节点应该保留，或者有过滤后的子节点，则保留该节点
      if (shouldKeep || (filteredChildren && filteredChildren.length > 0)) {
        const newItem = { ...item } as T;
        
        // 如果有子节点，更新子节点
        if (filteredChildren) {
          (newItem as any)[childrenKey] = filteredChildren;
        }
        
        result.push(newItem);
      }
    }
    
    return result;
  }

  return filterTree(target);
}
