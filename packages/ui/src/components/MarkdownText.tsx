import React from 'react';

interface MarkdownTextProps {
  children: string;
  className?: string;
}

export function MarkdownText({ children, className = '' }: MarkdownTextProps) {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string): React.ReactNode => {
    // Split by lines to handle line breaks
    const lines = text.split('\n');
    
    return lines.map((line, lineIndex) => {
      // Handle empty lines
      if (line.trim() === '') {
        return <br key={lineIndex} />;
      }
      
      // Parse inline formatting
      const parts = line.split(/(\*\*.*?\*\*)/g);
      
      const parsedParts = parts.map((part, partIndex) => {
        // Handle bold text **text**
        if (part.startsWith('**') && part.endsWith('**')) {
          const boldText = part.slice(2, -2);
          return <strong key={partIndex} className="font-bold">{boldText}</strong>;
        }
        
        // Handle links [text](url) or plain URLs
        if (part.includes('http')) {
          const urlRegex = /(https?:\/\/[^\s)]+)(?=\)|$|\s)/g;
          return part.split(urlRegex).map((urlPart, urlIndex) => {
            if (urlPart.match(/^https?:\/\//)) {
              return (
                <a 
                  key={urlIndex} 
                  href={urlPart} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 hover:text-blue-200 rounded border border-blue-500/30 hover:border-blue-400/50 transition-all duration-200 font-medium break-all text-xs sm:text-sm max-w-full min-w-0"
                >
                  <span className="truncate">🔗 {urlPart}</span>
                  <svg className="h-3 w-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              );
            }
            return urlPart;
          });
        }
        
        return part;
      });
      
      return (
        <span key={lineIndex}>
          {parsedParts}
          {lineIndex < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <div className={`${className} break-words overflow-wrap-anywhere leading-relaxed hyphens-auto`}>
      {parseMarkdown(children)}
    </div>
  );
}
