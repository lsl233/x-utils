import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { streamText, StreamTextOptions } from '../../../src/string/stream-text'

describe('streamText', () => {
  beforeEach(() => {
    vi.clearAllTimers()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('should stream text character by character with default delay', async () => {
    const text = 'Hello'
    const onCharMock = vi.fn()
    const onCompleteMock = vi.fn()

    const promise = streamText(text, {
      onChar: onCharMock,
      onComplete: onCompleteMock
    })

    // 快进时间以完成所有延迟
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Hello')
    expect(onCharMock).toHaveBeenCalledTimes(5)
    expect(onCharMock).toHaveBeenNthCalledWith(1, 'H', 'H')
    expect(onCharMock).toHaveBeenNthCalledWith(2, 'He', 'e')
    expect(onCharMock).toHaveBeenNthCalledWith(3, 'Hel', 'l')
    expect(onCharMock).toHaveBeenNthCalledWith(4, 'Hell', 'l')
    expect(onCharMock).toHaveBeenNthCalledWith(5, 'Hello', 'o')
    expect(onCompleteMock).toHaveBeenCalledWith('Hello')
  })

  test('should work with custom delay', async () => {
    const text = 'Hi'
    const onCharMock = vi.fn()
    const customDelay = 100

    const promise = streamText(text, {
      delay: customDelay,
      onChar: onCharMock
    })

    // 完成所有计时器
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Hi')
    expect(onCharMock).toHaveBeenCalledTimes(2)
    expect(onCharMock).toHaveBeenNthCalledWith(1, 'H', 'H')
    expect(onCharMock).toHaveBeenNthCalledWith(2, 'Hi', 'i')
  })

  test('should work without any options', async () => {
    const text = 'Test'
    
    const promise = streamText(text)
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Test')
  })

  test('should work with empty options object', async () => {
    const text = 'Test'
    
    const promise = streamText(text, {})
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Test')
  })

  test('should handle empty string', async () => {
    const onCharMock = vi.fn()
    const onCompleteMock = vi.fn()

    const promise = streamText('', {
      onChar: onCharMock,
      onComplete: onCompleteMock
    })

    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('')
    expect(onCharMock).not.toHaveBeenCalled()
    expect(onCompleteMock).toHaveBeenCalledWith('')
  })

  test('should handle single character', async () => {
    const onCharMock = vi.fn()
    const onCompleteMock = vi.fn()

    const promise = streamText('A', {
      onChar: onCharMock,
      onComplete: onCompleteMock
    })

    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('A')
    expect(onCharMock).toHaveBeenCalledTimes(1)
    expect(onCharMock).toHaveBeenCalledWith('A', 'A')
    expect(onCompleteMock).toHaveBeenCalledWith('A')
  })

  test('should handle special characters and unicode', async () => {
    const text = '你好🌟!'
    const onCharMock = vi.fn()

    const promise = streamText(text, { onChar: onCharMock })
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('你好🌟!')
    expect(onCharMock).toHaveBeenCalledTimes(4)
    expect(onCharMock).toHaveBeenNthCalledWith(1, '你', '你')
    expect(onCharMock).toHaveBeenNthCalledWith(2, '你好', '好')
    expect(onCharMock).toHaveBeenNthCalledWith(3, '你好🌟', '🌟')
    expect(onCharMock).toHaveBeenNthCalledWith(4, '你好🌟!', '!')
  })

  test('should handle whitespace and newlines', async () => {
    const text = 'A B\nC'
    const onCharMock = vi.fn()

    const promise = streamText(text, { onChar: onCharMock })
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('A B\nC')
    expect(onCharMock).toHaveBeenCalledTimes(5)
    expect(onCharMock).toHaveBeenNthCalledWith(2, 'A ', ' ')
    expect(onCharMock).toHaveBeenNthCalledWith(4, 'A B\n', '\n')
  })

  test('should work with only onChar callback', async () => {
    const text = 'Test'
    const onCharMock = vi.fn()

    const promise = streamText(text, { onChar: onCharMock })
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Test')
    expect(onCharMock).toHaveBeenCalledTimes(4)
  })

  test('should work with only onComplete callback', async () => {
    const text = 'Test'
    const onCompleteMock = vi.fn()

    const promise = streamText(text, { onComplete: onCompleteMock })
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Test')
    expect(onCompleteMock).toHaveBeenCalledWith('Test')
  })

  test('should work with zero delay', async () => {
    const text = 'Fast'
    const onCharMock = vi.fn()

    const promise = streamText(text, {
      delay: 0,
      onChar: onCharMock
    })

    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe('Fast')
    expect(onCharMock).toHaveBeenCalledTimes(4)
  })

  test('should throw error for non-string input', async () => {
    await expect(streamText(123 as any)).rejects.toThrow('Text must be a string')
    await expect(streamText(null as any)).rejects.toThrow('Text must be a string')
    await expect(streamText(undefined as any)).rejects.toThrow('Text must be a string')
    await expect(streamText({} as any)).rejects.toThrow('Text must be a string')
    await expect(streamText([] as any)).rejects.toThrow('Text must be a string')
  })

  test('should handle long text efficiently', async () => {
    const longText = 'A'.repeat(1000)
    const onCharMock = vi.fn()

    const promise = streamText(longText, { onChar: onCharMock })
    await vi.runAllTimersAsync()
    const result = await promise

    expect(result).toBe(longText)
    expect(onCharMock).toHaveBeenCalledTimes(1000)
  })

  test('should maintain correct timing sequence', async () => {
    const text = 'ABC'
    const callOrder: string[] = []
    
    const promise = streamText(text, {
      delay: 50,
      onChar: (fullText, char) => {
        callOrder.push(`char:${char}:${fullText}`)
      },
      onComplete: (fullText) => {
        callOrder.push(`complete:${fullText}`)
      }
    })

    // 完成所有计时器
    await vi.runAllTimersAsync()
    await promise

    expect(callOrder).toEqual([
      'char:A:A', 
      'char:B:AB', 
      'char:C:ABC', 
      'complete:ABC'
    ])
  })
})