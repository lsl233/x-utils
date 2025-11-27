
export interface StreamTextOptions {
  /** 每个字符之间的延迟时间（毫秒），默认为 30ms */
  delay?: number
  /** 每输出一个字符时的回调函数 */
  onChar?: (fullText: string, currentChar: string) => void
  /** 流式输出完成时的回调函数 */
  onComplete?: (fullText: string) => void
}

export const streamText = async (text: string, options: StreamTextOptions = {}) => {
  const { delay = 30, onChar, onComplete } = options
  
  if (typeof text !== 'string') {
    throw new Error('Text must be a string')
  }
  
  let accumulatedText = ''
  
  for (const currentChar of text) {
    accumulatedText += currentChar
    
    // 调用字符回调
    onChar?.(accumulatedText, currentChar)
    
    // 等待指定的延迟时间
    await new Promise(resolve => setTimeout(resolve, delay))
  }
  
  // 调用完成回调
  onComplete?.(accumulatedText)
  
  return accumulatedText
}
