import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { Queue, QueueItem, QueueProcessor, QueueOptions } from '../../../src/queue'

describe('Queue', () => {
  let mockProcessor: ReturnType<typeof vi.fn>
  let mockErrorHandler: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.clearAllTimers()
    vi.useFakeTimers()
    mockProcessor = vi.fn().mockResolvedValue(undefined)
    mockErrorHandler = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('基本功能', () => {
    test('应该能创建队列实例', () => {
      const queue = new Queue(mockProcessor)
      expect(queue).toBeInstanceOf(Queue)
      expect(queue.length).toBe(0)
      expect(queue.isEmpty).toBe(true)
      expect(queue.isProcessing).toBe(false)
    })

    test('应该能添加项目到队列', () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      expect(queue.length).toBe(2)
      expect(queue.isEmpty).toBe(false)
      expect(queue.items).toEqual(['item1', 'item2'])
    })

    test('append 方法应该与 enqueue 方法功能相同', () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.append('item1')
      queue.enqueue('item2')
      
      expect(queue.length).toBe(2)
      expect(queue.items).toEqual(['item1', 'item2'])
    })
  })

  describe('队列处理', () => {
    test('应该按顺序处理数据项目', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      queue.enqueue('item3')
      
      await queue.process()
      
      expect(mockProcessor).toHaveBeenCalledTimes(3)
      expect(mockProcessor).toHaveBeenNthCalledWith(1, 'item1')
      expect(mockProcessor).toHaveBeenNthCalledWith(2, 'item2')
      expect(mockProcessor).toHaveBeenNthCalledWith(3, 'item3')
      expect(queue.isEmpty).toBe(true)
    })

    test('应该能处理函数项目', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      const mockFunction1 = vi.fn().mockResolvedValue(undefined)
      const mockFunction2 = vi.fn().mockResolvedValue(undefined)
      
      queue.enqueue(mockFunction1)
      queue.enqueue('data')
      queue.enqueue(mockFunction2)
      
      await queue.process()
      
      expect(mockFunction1).toHaveBeenCalledTimes(1)
      expect(mockFunction2).toHaveBeenCalledTimes(1)
      expect(mockProcessor).toHaveBeenCalledTimes(1)
      expect(mockProcessor).toHaveBeenCalledWith('data')
    })

    test('run 方法应该与 process 方法功能相同', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      await queue.run()
      
      expect(mockProcessor).toHaveBeenCalledTimes(2)
      expect(queue.isEmpty).toBe(true)
    })
  })

  describe('自动处理', () => {
    test('默认情况下应该自动开始处理', async () => {
      const queue = new Queue(mockProcessor)
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      // 等待异步处理完成
      await vi.runAllTimersAsync()
      
      expect(mockProcessor).toHaveBeenCalledTimes(2)
      expect(queue.isEmpty).toBe(true)
    })

    test('禁用自动处理时不应该自动开始', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      await vi.runAllTimersAsync()
      
      expect(mockProcessor).not.toHaveBeenCalled()
      expect(queue.length).toBe(2)
    })
  })

  describe('并发控制', () => {
    test('应该防止并发处理', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      // 同时启动多个处理
      const promise1 = queue.process()
      const promise2 = queue.process()
      const promise3 = queue.process()
      
      await Promise.all([promise1, promise2, promise3])
      
      // 每个项目只应该被处理一次
      expect(mockProcessor).toHaveBeenCalledTimes(2)
    })

    test('处理过程中 isProcessing 应该为 true', async () => {
      let isProcessingDuringExecution = false
      const slowProcessor = vi.fn().mockImplementation(async () => {
        isProcessingDuringExecution = queue.isProcessing
        await new Promise(resolve => setTimeout(resolve, 100))
      })
      
      const queue = new Queue(slowProcessor, { autoStart: false })
      queue.enqueue('item')
      
      const promise = queue.process()
      await vi.advanceTimersByTimeAsync(50)
      
      expect(queue.isProcessing).toBe(true)
      
      await vi.runAllTimersAsync()
      await promise
      
      expect(isProcessingDuringExecution).toBe(true)
      expect(queue.isProcessing).toBe(false)
    })
  })

  describe('错误处理', () => {
    test('处理器错误不应该停止队列处理', async () => {
      const queue = new Queue(mockProcessor, { 
        autoStart: false,
        onError: mockErrorHandler
      })
      
      // 设置第二个调用抛出错误
      mockProcessor.mockResolvedValueOnce(undefined)
      mockProcessor.mockRejectedValueOnce(new Error('Processing error'))
      mockProcessor.mockResolvedValueOnce(undefined)
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      queue.enqueue('item3')
      
      await queue.process()
      
      expect(mockProcessor).toHaveBeenCalledTimes(3)
      expect(mockErrorHandler).toHaveBeenCalledTimes(1)
      expect(mockErrorHandler).toHaveBeenCalledWith(
        expect.any(Error),
        'item2'
      )
      expect(queue.isEmpty).toBe(true)
    })

    test('函数项目错误不应该停止队列处理', async () => {
      const queue = new Queue(mockProcessor, { 
        autoStart: false,
        onError: mockErrorHandler
      })
      
      const errorFunction = vi.fn().mockRejectedValue(new Error('Function error'))
      
      queue.enqueue('item1')
      queue.enqueue(errorFunction)
      queue.enqueue('item2')
      
      await queue.process()
      
      expect(mockProcessor).toHaveBeenCalledTimes(2)
      expect(errorFunction).toHaveBeenCalledTimes(1)
      expect(mockErrorHandler).toHaveBeenCalledTimes(1)
      expect(queue.isEmpty).toBe(true)
    })

    test('应该使用默认错误处理器', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      mockProcessor.mockRejectedValueOnce(new Error('Test error'))
      queue.enqueue('item')
      
      await queue.process()
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Queue processing error:',
        expect.any(Error)
      )
      
      consoleSpy.mockRestore()
    })
  })

  describe('队列管理', () => {
    test('应该能清空队列', () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      queue.enqueue('item3')
      
      expect(queue.length).toBe(3)
      
      queue.clear()
      
      expect(queue.length).toBe(0)
      expect(queue.isEmpty).toBe(true)
      expect(queue.items).toEqual([])
    })

    test('items getter 应该返回只读副本', () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      const items = queue.items
      expect(items).toEqual(['item1', 'item2'])
      
      // 修改返回的数组不应该影响原队列
      ;(items as any).push('item3')
      expect(queue.length).toBe(2)
      expect(queue.items).toEqual(['item1', 'item2'])
    })
  })

  describe('等待完成', () => {
    test('waitForCompletion 应该等待队列处理完成', async () => {
      const queue = new Queue(mockProcessor)
      let completed = false
      
      // 添加一些项目
      queue.enqueue('item1')
      queue.enqueue('item2')
      
      // 等待完成
      queue.waitForCompletion().then(() => {
        completed = true
      })
      
      // 推进时间以完成处理
      await vi.runAllTimersAsync()
      
      expect(completed).toBe(true)
      expect(queue.isEmpty).toBe(true)
      expect(queue.isProcessing).toBe(false)
    })

    test('空队列的 waitForCompletion 应该立即完成', async () => {
      const queue = new Queue(mockProcessor)
      let completed = false
      
      queue.waitForCompletion().then(() => {
        completed = true
      })
      
      await vi.runAllTimersAsync()
      
      expect(completed).toBe(true)
    })
  })

  describe('泛型支持', () => {
    test('应该支持特定类型的队列', async () => {
      interface Task {
        id: number
        name: string
      }
      
      const taskProcessor = vi.fn().mockResolvedValue(undefined)
      const queue = new Queue<Task>(taskProcessor, { autoStart: false })
      
      const task1: Task = { id: 1, name: 'Task 1' }
      const task2: Task = { id: 2, name: 'Task 2' }
      
      queue.enqueue(task1)
      queue.enqueue(task2)
      
      await queue.process()
      
      expect(taskProcessor).toHaveBeenCalledTimes(2)
      expect(taskProcessor).toHaveBeenNthCalledWith(1, task1)
      expect(taskProcessor).toHaveBeenNthCalledWith(2, task2)
    })

    test('应该支持混合类型（数据和函数）', async () => {
      const queue = new Queue<string>(mockProcessor, { autoStart: false })
      const mockFunction = vi.fn().mockResolvedValue(undefined)
      
      queue.enqueue('data')
      queue.enqueue(mockFunction)
      queue.enqueue('more data')
      
      await queue.process()
      
      expect(mockProcessor).toHaveBeenCalledTimes(2)
      expect(mockProcessor).toHaveBeenCalledWith('data')
      expect(mockProcessor).toHaveBeenCalledWith('more data')
      expect(mockFunction).toHaveBeenCalledTimes(1)
    })
  })

  describe('边界情况', () => {
    test('应该处理空队列', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      await queue.process()
      
      expect(mockProcessor).not.toHaveBeenCalled()
      expect(queue.isEmpty).toBe(true)
    })

    test('应该处理在处理过程中添加的新项目', async () => {
      const queue = new Queue(mockProcessor, { autoStart: false })
      
      // 在处理器中添加新项目
      mockProcessor.mockImplementationOnce(async () => {
        queue.enqueue('new item')
      })
      
      queue.enqueue('initial item')
      await queue.process()
      
      expect(mockProcessor).toHaveBeenCalledTimes(2)
      expect(mockProcessor).toHaveBeenCalledWith('initial item')
      expect(mockProcessor).toHaveBeenCalledWith('new item')
    })
  })
})