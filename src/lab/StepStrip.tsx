// 단계 카드 띠: 눌러서 한 단계씩 펼칩니다. 막힘·채택 상태를 색으로 구분합니다.
import { useState } from 'react';
import type { Step } from '../types';

export interface StripItem { tag: string; title: string; lines: string[]; state?: 'blocked' | 'ok' | 'win' }

export const fromSteps = (steps: Step[]): StripItem[] =>
  steps.map((s, i) => ({
    tag: s.ver ?? String(i + 1).padStart(2, '0'),
    title: s.title,
    lines: s.lines.map((l) => (l.label ? `${l.label}: ${l.text}` : l.text)),
    state: s.lines.some((l) => l.label === '막힌 점') ? 'blocked' : 'ok',
  }));

export function StepStrip({ items, initial = -1, cols }: { items: StripItem[]; initial?: number; cols?: number }) {
  const [open, setOpen] = useState(initial);
  return (
    <ol className={cols === 1 ? "vs one" : "vs"} style={{ ['--cols' as string]: cols ?? items.length }}>
      {items.map((s, i) => (
        <li key={s.title} className={`${s.state ?? 'ok'}${i === open ? ' open' : ''}`}>
          <button type="button" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
            <span className="vs-tag">{s.tag}</span>
            <span className="vs-title">{s.title}</span>
          </button>
          {i === open && (
            <div className="vs-body">
              {s.lines.map((l) => <p key={l}>{l}</p>)}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
