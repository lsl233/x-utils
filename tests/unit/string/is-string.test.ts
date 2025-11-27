import { expect, test, describe } from 'vitest'
import * as xUtils from '../../../src/index'

describe('isString', () => {
  test('should return true for string values', () => {
    // 空字符串
    expect(xUtils.isString('')).toBe(true)
    
    // 普通字符串
    expect(xUtils.isString('hello')).toBe(true)
    expect(xUtils.isString('world')).toBe(true)
    
    // 包含特殊字符的字符串
    expect(xUtils.isString('hello world')).toBe(true)
    expect(xUtils.isString('hello\nworld')).toBe(true)
    expect(xUtils.isString('hello\tworld')).toBe(true)
    
    // 数字字符串
    expect(xUtils.isString('123')).toBe(true)
    expect(xUtils.isString('0')).toBe(true)
    expect(xUtils.isString('-123')).toBe(true)
    expect(xUtils.isString('3.14')).toBe(true)
    
    // 布尔值字符串
    expect(xUtils.isString('true')).toBe(true)
    expect(xUtils.isString('false')).toBe(true)
    
    // 特殊值字符串
    expect(xUtils.isString('null')).toBe(true)
    expect(xUtils.isString('undefined')).toBe(true)
    
    // Unicode 字符串
    expect(xUtils.isString('你好')).toBe(true)
    expect(xUtils.isString('🚀')).toBe(true)
    
    // 使用 String 构造函数创建的字符串
    expect(xUtils.isString(String('test'))).toBe(true)
    expect(xUtils.isString(String(123))).toBe(true)
  })

  test('should return false for number values', () => {
    expect(xUtils.isString(0)).toBe(false)
    expect(xUtils.isString(123)).toBe(false)
    expect(xUtils.isString(-123)).toBe(false)
    expect(xUtils.isString(3.14)).toBe(false)
    expect(xUtils.isString(Infinity)).toBe(false)
    expect(xUtils.isString(-Infinity)).toBe(false)
    expect(xUtils.isString(NaN)).toBe(false)
  })

  test('should return false for boolean values', () => {
    expect(xUtils.isString(true)).toBe(false)
    expect(xUtils.isString(false)).toBe(false)
  })

  test('should return false for null and undefined', () => {
    expect(xUtils.isString(null)).toBe(false)
    expect(xUtils.isString(undefined)).toBe(false)
  })

  test('should return false for objects', () => {
    expect(xUtils.isString({})).toBe(false)
    expect(xUtils.isString({ toString: () => 'string' })).toBe(false)
    expect(xUtils.isString(new Date())).toBe(false)
    expect(xUtils.isString(new RegExp('test'))).toBe(false)
    expect(xUtils.isString(new Error('error'))).toBe(false)
    
    // String 对象（不是原始字符串）
    expect(xUtils.isString(new String('test'))).toBe(false)
  })

  test('should return false for arrays', () => {
    expect(xUtils.isString([])).toBe(false)
    expect(xUtils.isString(['hello'])).toBe(false)
    expect(xUtils.isString([1, 2, 3])).toBe(false)
  })

  test('should return false for functions', () => {
    expect(xUtils.isString(() => {})).toBe(false)
    expect(xUtils.isString(function() {})).toBe(false)
    expect(xUtils.isString(async () => {})).toBe(false)
    expect(xUtils.isString(function* generator() {})).toBe(false)
  })

  test('should return false for symbols', () => {
    expect(xUtils.isString(Symbol('test'))).toBe(false)
    expect(xUtils.isString(Symbol.for('test'))).toBe(false)
  })

  test('should return false for bigint', () => {
    expect(xUtils.isString(BigInt(123))).toBe(false)
    expect(xUtils.isString(123n)).toBe(false)
  })
})
