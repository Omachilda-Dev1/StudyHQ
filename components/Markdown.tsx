import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** Renders AI output safely: raw HTML in the markdown is ignored, links open in a new tab. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-study">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
