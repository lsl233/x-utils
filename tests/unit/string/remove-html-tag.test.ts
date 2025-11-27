import { expect, test, describe } from 'vitest'
import * as xUtils from '../../../src/index'

describe('removeHTMLTag', () => {
  test('should remove basic HTML tags', () => {
    // 基本标签
    expect(xUtils.removeHTMLTag('<p>Hello World</p>')).toBe('Hello World')
    expect(xUtils.removeHTMLTag('<div>Content</div>')).toBe('Content')
    expect(xUtils.removeHTMLTag('<span>Text</span>')).toBe('Text')
    expect(xUtils.removeHTMLTag('<h1>Title</h1>')).toBe('Title')
    expect(xUtils.removeHTMLTag('<a>Link</a>')).toBe('Link')
  })

  test('should remove self-closing tags', () => {
    expect(xUtils.removeHTMLTag('Before<br>After')).toBe('BeforeAfter')
    expect(xUtils.removeHTMLTag('Line1<hr>Line2')).toBe('Line1Line2')
    expect(xUtils.removeHTMLTag('Image<img>Text')).toBe('ImageText')
    expect(xUtils.removeHTMLTag('Input<input>Field')).toBe('InputField')
    expect(xUtils.removeHTMLTag('Break<br/>Line')).toBe('BreakLine')
  })

  test('should remove tags with attributes', () => {
    expect(xUtils.removeHTMLTag('<p class="text">Hello</p>')).toBe('Hello')
    expect(xUtils.removeHTMLTag('<div id="container" class="main">Content</div>')).toBe('Content')
    expect(xUtils.removeHTMLTag('<a href="https://example.com" target="_blank">Link</a>')).toBe('Link')
    expect(xUtils.removeHTMLTag('<img src="image.jpg" alt="Image" width="100">')).toBe('')
    expect(xUtils.removeHTMLTag('<input type="text" name="username" value="test">')).toBe('')
  })

  test('should remove nested HTML tags', () => {
    expect(xUtils.removeHTMLTag('<div><p>Hello <span>World</span></p></div>')).toBe('Hello World')
    expect(xUtils.removeHTMLTag('<ul><li>Item 1</li><li>Item 2</li></ul>')).toBe('Item 1Item 2')
    expect(xUtils.removeHTMLTag('<table><tr><td>Cell</td></tr></table>')).toBe('Cell')
    expect(xUtils.removeHTMLTag('<div><h1>Title</h1><p>Content</p></div>')).toBe('TitleContent')
  })

  test('should remove multiple tags in sequence', () => {
    expect(xUtils.removeHTMLTag('<p>Para1</p><p>Para2</p>')).toBe('Para1Para2')
    expect(xUtils.removeHTMLTag('<h1>Title</h1><h2>Subtitle</h2><p>Content</p>')).toBe('TitleSubtitleContent')
    expect(xUtils.removeHTMLTag('<div>Div1</div><span>Span1</span><div>Div2</div>')).toBe('Div1Span1Div2')
  })

  test('should handle tags with special characters in attributes', () => {
    expect(xUtils.removeHTMLTag('<div data-value="test&amp;data">Content</div>')).toBe('Content')
    expect(xUtils.removeHTMLTag('<p style="color: red; font-size: 14px;">Text</p>')).toBe('Text')
    expect(xUtils.removeHTMLTag('<a href="mailto:test@example.com">Email</a>')).toBe('Email')
    expect(xUtils.removeHTMLTag('<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==">')).toBe('')
  })

  test('should handle malformed or incomplete tags', () => {
    // 不完整的标签
    expect(xUtils.removeHTMLTag('<div>Content')).toBe('Content')
    expect(xUtils.removeHTMLTag('Content</div>')).toBe('Content')
    expect(xUtils.removeHTMLTag('<>Content</>')).toBe('<>Content</>')
    
    // 标签中包含 > 符号
    expect(xUtils.removeHTMLTag('<div>5 > 3</div>')).toBe('5 > 3')
    expect(xUtils.removeHTMLTag('Price: $10 > $5')).toBe('Price: $10 > $5')
  })

  test('should handle empty and whitespace content', () => {
    expect(xUtils.removeHTMLTag('')).toBe('')
    expect(xUtils.removeHTMLTag('<p></p>')).toBe('')
    expect(xUtils.removeHTMLTag('<div>   </div>')).toBe('   ')
    expect(xUtils.removeHTMLTag('<span>\n\t</span>')).toBe('\n\t')
    expect(xUtils.removeHTMLTag('   <p>Text</p>   ')).toBe('   Text   ')
  })

  test('should handle text without HTML tags', () => {
    expect(xUtils.removeHTMLTag('Plain text')).toBe('Plain text')
    expect(xUtils.removeHTMLTag('Text with numbers 123')).toBe('Text with numbers 123')
    expect(xUtils.removeHTMLTag('Special chars: !@#$%^&*()')).toBe('Special chars: !@#$%^&*()')
    expect(xUtils.removeHTMLTag('Unicode: 你好世界 🌍')).toBe('Unicode: 你好世界 🌍')
  })

  test('should handle complex HTML structures', () => {
    const complexHTML = `
      <html>
        <head>
          <title>Page Title</title>
          <meta charset="utf-8">
        </head>
        <body>
          <header>
            <h1>Main Title</h1>
            <nav>
              <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
              </ul>
            </nav>
          </header>
          <main>
            <article>
              <h2>Article Title</h2>
              <p>This is a <strong>paragraph</strong> with <em>emphasis</em>.</p>
              <img src="image.jpg" alt="Description">
            </article>
          </main>
          <footer>
            <p>&copy; 2023 Company Name</p>
          </footer>
        </body>
      </html>
    `
    
    const expected = `
      
        
          Page Title
          
        
        
          
            Main Title
            
              
                Home
                About
              
            
          
          
            
              Article Title
              This is a paragraph with emphasis.
              
            
          
          
            &copy; 2023 Company Name
          
        
      
    `
    
    expect(xUtils.removeHTMLTag(complexHTML)).toBe(expected)
  })

  test('should handle HTML entities and special cases', () => {
    // HTML 实体不会被处理（因为函数只移除标签）
    expect(xUtils.removeHTMLTag('<p>&amp; &lt; &gt; &quot;</p>')).toBe('&amp; &lt; &gt; &quot;')
    expect(xUtils.removeHTMLTag('<div>Price: &dollar;100</div>')).toBe('Price: &dollar;100')
    
    // 包含 < 和 > 但不是标签的情况
    expect(xUtils.removeHTMLTag('Math: 5 < 10 > 3')).toBe('Math: 5 < 10 > 3')
    expect(xUtils.removeHTMLTag('Code: if (x < y && y > z)')).toBe('Code: if (x < y && y > z)')
  })

  test('should handle script and style tags', () => {
    expect(xUtils.removeHTMLTag('<script>alert("hello")</script>')).toBe('alert("hello")')
    expect(xUtils.removeHTMLTag('<style>body { color: red; }</style>')).toBe('body { color: red; }')
    expect(xUtils.removeHTMLTag('<script type="text/javascript">console.log("test")</script>')).toBe('console.log("test")')
  })

  test('should handle comments (default behavior: comments are not removed)', () => {
    // 默认情况下不移除 HTML 注释
    expect(xUtils.removeHTMLTag('<!-- This is a comment -->')).toBe('<!-- This is a comment -->')
    expect(xUtils.removeHTMLTag('<p>Text</p><!-- Comment --><div>More text</div>')).toBe('Text<!-- Comment -->More text')
  })

  test('should handle options parameter', () => {
    // 测试不传 options 参数的情况（向后兼容）
    expect(xUtils.removeHTMLTag('<p>Hello</p>')).toBe('Hello')
    
    // 测试传空对象的情况
    expect(xUtils.removeHTMLTag('<p>Hello</p>', {})).toBe('Hello')
    
    // 测试 removeComments: false（默认行为）
    expect(xUtils.removeHTMLTag('<p>Text</p><!-- Comment -->', { removeComments: false })).toBe('Text<!-- Comment -->')
  })

  test('should remove comments when removeComments option is true', () => {
    // 测试 removeComments: true
    expect(xUtils.removeHTMLTag('<!-- This is a comment -->', { removeComments: true })).toBe('')
    expect(xUtils.removeHTMLTag('<p>Text</p><!-- Comment --><div>More text</div>', { removeComments: true })).toBe('TextMore text')
    
    // 测试多个注释
    expect(xUtils.removeHTMLTag('<!-- Comment 1 --><p>Text</p><!-- Comment 2 -->', { removeComments: true })).toBe('Text')
    
    // 测试多行注释
    expect(xUtils.removeHTMLTag(`<!-- 
      This is a 
      multi-line comment 
    --><p>Content</p>`, { removeComments: true })).toBe('Content')
    
    // 测试嵌套在HTML中的注释
    expect(xUtils.removeHTMLTag('<div><!-- Comment --><span>Text</span><!-- Another comment --></div>', { removeComments: true })).toBe('Text')
    
    // 测试注释中包含特殊字符
    expect(xUtils.removeHTMLTag('<!-- Comment with <tags> and & symbols --><p>Text</p>', { removeComments: true })).toBe('Text')
  })

  test('should handle edge cases with comments', () => {
    // 测试不完整的注释（这些不应该被当作注释处理）
    expect(xUtils.removeHTMLTag('<!-- incomplete comment', { removeComments: true })).toBe('<!-- incomplete comment')
    expect(xUtils.removeHTMLTag('incomplete comment -->', { removeComments: true })).toBe('incomplete comment -->')
    
    // 测试嵌套的注释标记（HTML不支持嵌套注释）
    expect(xUtils.removeHTMLTag('<!-- outer <!-- inner --> outer -->', { removeComments: true })).toBe(' outer -->')
    
    // 测试空注释
    expect(xUtils.removeHTMLTag('<!---->', { removeComments: true })).toBe('')
    expect(xUtils.removeHTMLTag('<!--  -->', { removeComments: true })).toBe('')
  })
})