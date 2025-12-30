
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface MathRendererProps {
  content: string;
  className?: string;
  theme?: 'light' | 'dark';
  inline?: boolean;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '', theme = 'dark', inline = false }) => {
  const proseClass = theme === 'dark' ? 'prose-invert' : 'prose-slate';
  
  if (inline) {
    return (
       <div className={`prose ${proseClass} prose-sm ${className} inline-block leading-none`}>
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              p: ({ children }) => <span className="m-0 p-0 font-mono font-bold leading-none">{children}</span>,
            }}
          >
            {content}
          </ReactMarkdown>
       </div>
    );
  }

  return (
    <div className={`prose ${proseClass} max-w-none prose-sm sm:prose-base ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => <p className={`mb-4 last:mb-0 leading-relaxed font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>{children}</p>,
          ol: ({ children }) => <ol className={`list-decimal pl-6 mb-4 space-y-4 marker:font-mono marker:text-xs ${theme === 'light' ? 'marker:text-blue-500' : 'marker:text-cyan-400'}`}>{children}</ol>,
          ul: ({ children }) => <ul className={`list-disc pl-6 mb-4 space-y-2 ${theme === 'light' ? 'marker:text-slate-300' : 'marker:text-slate-600'}`}>{children}</ul>,
          li: ({ children }) => <li className={`${theme === 'light' ? 'text-slate-600' : 'text-slate-400'} font-medium`}>{children}</li>,
          h1: ({ children }) => <h1 className={`text-lg font-space font-bold mb-4 uppercase tracking-widest border-b pb-2 ${theme === 'light' ? 'text-blue-600 border-slate-100' : 'text-cyan-400 border-white/5'}`}>{children}</h1>,
          h2: ({ children }) => <h2 className={`text-md font-space font-bold mb-3 uppercase tracking-wider ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{children}</h2>,
          strong: ({ children }) => <strong className={`font-bold ${theme === 'light' ? 'text-slate-900 underline decoration-blue-100 decoration-4' : 'text-white glow-text-cyan'}`}>{children}</strong>,
          code: ({ children }) => <code className={`px-1.5 py-0.5 rounded font-mono text-xs border ${theme === 'light' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-white/5 text-cyan-400 border-white/5'}`}>{children}</code>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
