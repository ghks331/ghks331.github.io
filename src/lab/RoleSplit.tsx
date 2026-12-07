// LLM과 코드의 역할을 바꾼 전후 비교. 스위치로 두 구조를 오갑니다.
// 문구는 data/projects.ts의 Part 2 설명과 v18–v24 단계 그대로입니다.
import { useState } from 'react';
import { sequora } from '../data/projects';

const { head, steps } = sequora.part2;
const last = steps[steps.length - 1];
const why = last.lines.find((l) => l.label === '왜')?.text ?? '';

type Chip = { who: 'llm' | 'code'; text: string };
const BEFORE: Chip[] = [
  { who: 'llm', text: '요청 해석' },
  { who: 'llm', text: '데이터 번호 확정' },
  { who: 'llm', text: '지시문 규칙 v1 → v17' },
];
const AFTER: Chip[] = [
  { who: 'llm', text: '데이터 ‘언급’만 추출' },
  { who: 'code', text: '카탈로그에서 후보 조회' },
  { who: 'llm', text: '후보 안에서만 선택' },
  { who: 'code', text: '표기 정리' },
];

export function RoleSplit() {
  const [after, setAfter] = useState(true);
  const chips = after ? AFTER : BEFORE;
  return (
    <div className="rs">
      <div className="rs-top">
        <div className="seg" role="radiogroup" aria-label="구조">
          <button type="button" role="radio" aria-checked={!after} onClick={() => setAfter(false)}>v1–v17: 지시문에 규칙 추가</button>
          <button type="button" role="radio" aria-checked={after} onClick={() => setAfter(true)}>{last.ver}: {last.title}</button>
        </div>
      </div>
      <div className="rs-lanes" aria-live="polite">
        {(['llm', 'code'] as const).map((who) => (
          <div className={`rs-lane ${who}`} key={who}>
            <span className="rs-who">{who === 'llm' ? 'LLM' : '코드'}</span>
            <div className="rs-row" style={{ ["--n" as string]: chips.length }}>
              {chips.map((c, i) => (
                <span key={`${after}-${i}`} className={`rs-chip${c.who === who ? '' : ' ghost'}`} style={{ animationDelay: `${i * 70}ms` }}>
                  {c.who === who ? c.text : ''}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="rs-notes">
        <p className={`rs-note${after ? ' on' : ''}`} aria-hidden={!after}>{head.desc}</p>
        <p className={`rs-note${after ? '' : ' on'}`} aria-hidden={after}>문제: {why}</p>
      </div>
    </div>
  );
}
