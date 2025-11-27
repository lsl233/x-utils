
interface RemoveHTMLTagOptions {
  /** 是否删除HTML注释，默认为 false */
  removeComments?: boolean
}

export const removeHTMLTag = (str: string, options: RemoveHTMLTagOptions = {}) => {
  const { removeComments = false } = options
  
  // 更精确的正则表达式来匹配HTML标签
  // 匹配以下模式：
  // 1. <tagname> 或 <tagname attributes>
  // 2. </tagname>
  // 3. <tagname/> 或 <tagname attributes/>
  // 但不匹配HTML注释 <!-- -->
  let result = str.replace(/<\/?[a-zA-Z][a-zA-Z0-9]*(?:\s[^>]*)?\/?>/g, '')
  
  // 如果配置了删除注释，则同时删除HTML注释
  if (removeComments) {
    result = result.replace(/<!--[\s\S]*?-->/g, '')
  }
  
  return result
}