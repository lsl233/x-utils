
export const isFunction = (value: any): value is Function => {
  return typeof value === 'function'
}

export const isFunctionImmediateCall = (fn: any, ...args: any[]) => {
  return isFunction(fn) && fn(...args)
}