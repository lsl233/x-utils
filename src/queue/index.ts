import { isFunction } from "../function"

/**
 * 队列项类型：可以是数据或函数
 */
export type QueueItem<T> = T | (() => Promise<void>)

/**
 * 队列处理器函数类型
 */
export type QueueProcessor<T> = (item: T) => Promise<void>

/**
 * 队列选项配置
 */
export interface QueueOptions {
  /** 是否自动开始处理队列，默认为 true */
  autoStart?: boolean
  /** 错误处理函数 */
  onError?: (error: Error, item: any) => void
}

/**
 * 异步任务队列类
 * 支持泛型，可以处理任意类型的数据或函数
 */
export class Queue<T = any> {
  private _items: QueueItem<T>[] = []
  private _isProcessing: boolean = false
  private _processor: QueueProcessor<T>
  private _options: Required<QueueOptions>

  constructor(processor: QueueProcessor<T>, options: QueueOptions = {}) {
    this._processor = processor
    this._options = {
      autoStart: true,
      onError: (error: Error) => console.error('Queue processing error:', error),
      ...options
    }
  }

  /**
   * 向队列添加项目
   * @param item 要添加的项目（数据或函数）
   */
  enqueue(item: QueueItem<T>): void {
    this._items.push(item)
    if (this._options.autoStart) {
      this.process()
    }
  }

  /**
   * 向队列添加项目（别名方法，保持向后兼容）
   * @param item 要添加的项目
   */
  append(item: QueueItem<T>): void {
    this.enqueue(item)
  }

  /**
   * 开始处理队列
   */
  async process(): Promise<void> {
    if (this._isProcessing) {
      return
    }

    this._isProcessing = true

    try {
      while (this._items.length > 0) {
        const item = this._items.shift()!
        
        try {
          if (isFunction(item)) {
            // 如果是函数，直接执行
            await (item as () => Promise<void>)()
          } else {
            // 如果是数据，使用处理器处理
            await this._processor(item as T)
          }
        } catch (error) {
          // 处理单个项目的错误
          this._options.onError(error as Error, item)
        }
      }
    } finally {
      this._isProcessing = false
    }
  }

  /**
   * 手动开始处理队列（别名方法，保持向后兼容）
   */
  async run(): Promise<void> {
    return this.process()
  }

  /**
   * 清空队列
   */
  clear(): void {
    this._items = []
  }

  /**
   * 获取队列长度
   */
  get length(): number {
    return this._items.length
  }

  /**
   * 检查队列是否为空
   */
  get isEmpty(): boolean {
    return this._items.length === 0
  }

  /**
   * 检查队列是否正在处理
   */
  get isProcessing(): boolean {
    return this._isProcessing
  }

  /**
   * 获取队列中的所有项目（只读）
   */
  get items(): readonly QueueItem<T>[] {
    return [...this._items]
  }

  /**
   * 等待队列处理完成
   */
  async waitForCompletion(): Promise<void> {
    while (this._isProcessing || !this.isEmpty) {
      await new Promise(resolve => setTimeout(resolve, 10))
    }
  }
}
