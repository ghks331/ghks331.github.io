// 단계 띠: 위에는 같은 크기의 단계 버튼, 아래에는 설명 한 칸.
// 모든 설명을 같은 칸에 겹쳐 두고 고른 것만 보이게 해서, 눌러도 칸 높이와 버튼 크기가 바뀌지 않습니다.
import { useId, useState } from 'react';
import type { Step } from '../types';

export interface StripItem { tag: string; title: string; lines: string[]; state?: 'blocked' | 'ok' | 'win' }

export const fromSteps = (steps: Step[]): StripItem[] =>
  steps.map((s, i) => ({
    tag: s.ver ?? String(i + 1).padStart(2, '0'),
    title: s.title,
    lines: s.lines.map((l) => (l.label ? `${l.label}: ${l.text}` : l.text)),
    state: s.lines.some((l) => l.label === '막힌 점') ? 'blocked' : 'ok',
  }));

export function StepStrip({ items, initial = 0, cols }: { items: StripItem[]; initial?: number; cols?: number }) {
  const [open, setOpen] = useState(Math.max(0, initial));
  const id = useId();
  return (
    <div className={cols === 1 ? 'vs one' : 'vs'}>
      <div className="vs-tabs" role="tablist" style={{ ['--cols' as string]: cols ?? items.length }}>
        {items.map((s, i) => (
          <button key={s.title} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === open} aria-controls={`${id}-p${i}`}
            tabIndex={i === open ? 0 : -1} className={s.state ?? 'ok'} onClick={() => setOpen(i)}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (open + d + items.length) % items.length;
              setOpen(n);
              document.getElementById(`${id}-t${n}`)?.focus();
            }}>
            <span className="vs-tag">{s.tag}</span>
            <span className="vs-title">{s.title}</span>
          </button>
        ))}
      </div>
      <div className="vs-panels">
        {items.map((s, i) => (
          <div key={s.title} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`}
            className={i === open ? 'vs-body on' : 'vs-body'} aria-hidden={i !== open}>
            {s.lines.map((l) => <p key={l}>{l}</p>)}
          </div>
        ))}
      </div>
    </div>
  );
}
