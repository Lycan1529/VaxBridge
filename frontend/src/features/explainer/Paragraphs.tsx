import type { InfoParagraph } from './patientInfo';

/** Infovac paragraphs exactly as fetched; consecutive list items become one list. */
export function Paragraphs({ items }: { items: InfoParagraph[] }) {
  const groups: InfoParagraph[][] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (item.list && last?.[0].list) last.push(item); else groups.push([item]);
  }
  return <>{groups.map((g, i) => g[0].list
    ? <ul key={i}>{g.map((x, j) => <li key={j}>{x.text}</li>)}</ul>
    : <p key={i}>{g[0].text}</p>)}</>;
}
