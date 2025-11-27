import { isArray } from "../array";
import { isFunction, isFunctionImmediateCall } from "../function";

interface TreeNode {
  [key: string]: any;
}

export interface DeepLoopOptions<T extends TreeNode = TreeNode> {
  callback?: (item: T, depth: number, parent: T | null) => void;
  childrenKey?: keyof T;
  stopWhen?: (item: T, depth: number, parent: T | null) => boolean;
}

/**
 * 深度遍历树形结构
 * 
 * @param {Array} target 目标数组
 * @param {Object} options 遍历选项
 * @param {Function} options.callback 每次循环执行的回调函数
 * @param {string} [options.childrenKey='children'] 子节点键名
 * @param {Function} [options.stopWhen] 遍历终止条件，返回 true 时停止遍历
 */
export function deepLoop<T extends TreeNode>(
  target: T[],
  options: DeepLoopOptions<T> = {}
) {
  const {
    callback,
    childrenKey = 'children',
    stopWhen,
  } = options;

  if (!isFunction(callback)) {
    throw new Error('callback is required and must be a function');
  }

  if (!isArray(target)) {
    throw new Error('target is required and must be an array');
  }

  // 递归遍历函数
  function traverse(nodes: T[], depth = 0, parent: T | null = null) {
    for (const item of nodes) {
      // 调试信息
      if (stopWhen) {
        console.log(`Processing item with id: ${item.id}, should stop: ${stopWhen(item, depth, parent)}`);
      }

      // 检查是否应该停止遍历
      if (isFunctionImmediateCall(stopWhen, item, depth, parent)) {
        console.log(`Stopping at item with id: ${item.id}`);
        break;
      }

      // 执行回调函数
      callback(item, depth, parent);

      // 递归遍历子节点
      const children = item[childrenKey];
      if (children && isArray(children)) {
        traverse(children as T[], depth + 1, item);
      }
    }
  }

  traverse(target);
}
