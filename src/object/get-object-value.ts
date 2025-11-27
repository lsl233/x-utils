
export function getObjectValue<T = any>(obj: any, path: string, defaultValue?: T): T {
  const keys = path.split('.')
  let current = obj
  for (const key of keys) {
    if (current[key] === undefined) {
      return defaultValue
    }
    current = current[key]
  }
  return current || defaultValue
}