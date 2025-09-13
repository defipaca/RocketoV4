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
          const urlRegex = /(https?:\/\/[^\s]+)/g;
          return part.split(urlRegex).map((urlPart, urlIndex) => {
            if (urlPart.match(/^https?:\/\//)) {
              return (
                <a 
                  key={urlIndex} 
                  href={urlPart} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  {urlPart}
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
    <div className={className}>
      {parseMarkdown(children)}
    </div>
  );
}
