import React from 'react';

type LegalBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

/**
 * Parses plain-text legal body content per contract:
 * - Line starting with `## ` => section heading
 * - Blank line => separates paragraphs/lists
 * - Lines starting with `- ` => bullet list items
 */
function parseLegalBody(body: string): LegalBlock[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: LegalBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      const headingText = trimmed.slice(3).trim();
      if (headingText) {
        blocks.push({ type: 'heading', text: headingText });
      }
      continue;
    }

    if (trimmed.startsWith('- ')) {
      flushParagraph();
      const itemText = trimmed.slice(2).trim();
      if (itemText) {
        listItems.push(itemText);
      }
      continue;
    }

    flushList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export default function LegalBodyRenderer({ body }: { body: string }) {
  const blocks = parseLegalBody(body);

  return (
    <div className="text-sm text-gray-700 space-y-4 leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h2
              key={idx}
              className="font-serif text-xl font-bold text-khair-deepForest pt-3 first:pt-0"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={idx} className="list-disc ps-6 space-y-1.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={idx}>{block.text}</p>;
      })}
    </div>
  );
}
