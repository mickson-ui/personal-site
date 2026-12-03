export type CaseBlock = {
  heading: string;
  paragraphs: string[];
};

/** Split a case-study body on its markdown headings. The files are short paragraphs. */
export function splitCase(body: string): CaseBlock[] {
  return body
    .split(/^## /m)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [heading, ...rest] = part.split('\n');
      const paragraphs = rest
        .join('\n')
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
      return { heading: (heading ?? '').trim(), paragraphs };
    });
}

function matches(block: CaseBlock, names: string[]): boolean {
  const heading = block.heading.toLowerCase();
  return names.some((name) => heading.includes(name));
}

/** Role is structured data. These three headings are the narrative, in design order. */
export function caseNarrative(blocks: CaseBlock[]) {
  return {
    challenge: blocks.find((block) =>
      matches(block, ['problem', 'brief', 'on the record', 'challenge']),
    ),
    solution: blocks.find((block) => matches(block, ['what i built', 'what i did', 'solution'])),
    outcome: blocks.find((block) => matches(block, ['outcome'])),
  };
}
