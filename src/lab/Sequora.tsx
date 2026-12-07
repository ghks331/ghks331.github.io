// SEQUORA: 한 문장 소개 → 에이전트 직접 돌려 보기 → 41%→87%까지의 버전 기록(눌러서 펼침)
import { useState } from 'react';
import { sequora } from '../data/projects';
import { AgentRun } from './AgentRun';
import { ScoreLab } from './ScoreLab';

const { head, part2, part3 } = sequora;
const [before, after] = part2.chart.groups[0].bars;
const STEPS = [
  ...part2.steps.map((s) => ({ tag: s.ver ?? '', title: s.title, lines: s.lines.map((l) => (l.label ? `${l.label}: ${l.text}` : l.text)), state: s.lines.some((l) => l.label === '막힌 점') ? 'blocked' : 'ok' })),
  { tag: `${before.value} → ${after.value}`, title: part3.head.title, lines: [part3.head.desc, `${part2.chart.caption}: ${before.label} ${before.value}, ${after.label} ${after.value}`], state: 'win' },
];

export function Sequora() {
  const [open, setOpen] = useState(STEPS.length - 2);
  return (
    <section className="sec" id="sequora" aria-labelledby="sq-t">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-no">01</p>
          <div>
            <h2 id="sq-t">{head.title}</h2>
            <p className="sec-line">{head.lead.statement}</p>
            <ul className="tags">
              {head.meta.slice(0, 2).map((m) => <li key={m.label}>{m.value}</li>)}
            </ul>
          </div>
        </div>
        <h3 className="sub-h">직접 돌려 보기</h3>
        <AgentRun />
        <h3 className="sub-h">모델과 RAG를 바꿔 보기</h3>
        <ScoreLab />
        <h3 className="sub-h">41%에서 87%까지</h3>
        <ol className="vs" role="list">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`${s.state}${i === open ? ' open' : ''}`}>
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
      </div>
    </section>
  );
}
