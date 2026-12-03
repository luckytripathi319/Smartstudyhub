import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Copy, Check } from 'lucide-react';

interface MarkdownMessageProps {
  content: string;
  className?: string;
  darkMode?: boolean;
}

/**
 * Preprocesses LaTeX math and formatting before passing to react-markdown:
 * 1. Converts \( ... \) to $...$
 * 2. Converts \[ ... \] to $$...$$
 * 3. Normalizes bolded math like **$formula$** or **$$formula$$** to avoid markdown parsing confusion
 */
function preprocessLaTeX(text: string): string {
  if (!text) return '';

  // 1. Convert block math \[ ... \] to $$...$$
  let processed = text.replace(/\\\[([\s\S]*?)\\\]/g, (_match, math) => `\n$$\n${math.trim()}\n$$\n`);

  // 2. Convert inline math \( ... \) to $...$
  processed = processed.replace(/\\\(([\s\S]*?)\\\)/g, (_match, math) => `$${math.trim()}$`);

  // 3. Normalize bold wrapped math (e.g., **$F = ma$** -> $F = ma$)
  processed = processed.replace(/\*\*\s*(\${1,2}[^$]+\${1,2})\s*\*\*/g, '$1');

  return processed;
}

interface CodeBlockProps {
  language?: string;
  codeString: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, codeString }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(codeString);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-950/70 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code to clipboard'}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed bg-slate-950/90 text-slate-100">
        <pre className="!bg-transparent !p-0 !m-0 font-mono">
          <code>{codeString}</code>
        </pre>
      </div>
    </div>
  );
};

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({
  content,
  className = '',
  darkMode = false,
}) => {
  const processed = preprocessLaTeX(content || '');

  return (
    <div
      className={`markdown-content text-sm sm:text-base leading-[1.6] ${
        darkMode ? 'text-slate-100' : 'text-slate-900'
      } ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [
            rehypeKatex,
            {
              throwOnError: false,
              strict: false,
              output: 'htmlAndMathml',
            },
          ],
        ]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-xl sm:text-2xl font-bold text-teal-700 dark:text-teal-400 mt-4 mb-2 tracking-tight first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg sm:text-xl font-bold text-teal-700 dark:text-teal-400 mt-3.5 mb-1.5 tracking-tight first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base sm:text-lg font-bold text-teal-700 dark:text-teal-400 mt-3 mb-1 first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm sm:text-base font-bold text-teal-700 dark:text-teal-400 mt-2 mb-1 first:mt-0">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="my-1.5 leading-[1.6] text-inherit">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-slate-900 dark:text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-inherit">{children}</em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside pl-5 my-2 space-y-1 leading-[1.6]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside pl-5 my-2 space-y-1 leading-[1.6]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="my-0.5 leading-[1.6]">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-teal-600 pl-3.5 my-2.5 italic bg-teal-500/10 py-1.5 rounded-r text-inherit">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="w-full my-3 overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-700">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-3 py-2 font-bold text-slate-900 dark:text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-slate-200 dark:border-slate-800 px-3 py-2 text-inherit">
              {children}
            </td>
          ),
          hr: () => (
            <hr className="my-3 border-t border-slate-200 dark:border-slate-800" />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-600 dark:text-teal-400 font-medium underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          ),
          code: ({ className: codeClassName, children, ...props }) => {
            const match = /language-(\w+)/.exec(codeClassName || '');
            const codeText = String(children).replace(/\n$/, '');
            const isMultiLine = codeText.includes('\n');

            // If it's a code block with language or multiple lines
            if (match || isMultiLine) {
              return (
                <CodeBlock
                  language={match ? match[1] : undefined}
                  codeString={codeText}
                />
              );
            }

            // Inline code
            return (
              <code
                className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-teal-800 dark:text-teal-300 border border-slate-300/50 dark:border-slate-700/50 inline-block font-semibold"
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
};
export default MarkdownMessage;
