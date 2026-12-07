// 경력: 연도 칸(2023–2026) 위에 활동을 기간만큼 걸쳐 놓습니다. 날짜·설명은 data/profile.ts 그대로입니다.
import { certificates, experiences, skills } from '../data/profile';

const FIRST = 2023;
const YEARS = [2023, 2024, 2025, 2026];
const years = (w: string) => (w.match(/\d{4}/g) ?? []).map(Number);
const startOf = (w: string) => { const m = w.match(/(\d{4})(?:\.(\d{2}))?/); return m ? +m[1] * 12 + (m[2] ? +m[2] - 1 : 0) : 0; };
const EVENTS = [...experiences]
  .sort((a, b) => startOf(a.when) - startOf(b.when))
  .map((x) => {
    const ys = years(x.when);
    const from = ys[0];
    const to = ys[ys.length - 1] ?? from;
    return { ...x, col: `${from - FIRST + 1} / ${to - FIRST + 2}` };
  });

export function Career() {
  return (
    <section className="sec" id="career" aria-labelledby="cr-t">
      <div className="wrap">
        <h2 className="sec-h" id="cr-t">경력과 활동</h2>
        <div className="yg">
          <div className="yg-years" aria-hidden="true">
            {YEARS.map((y) => <span key={y}>{y}</span>)}
          </div>
          <ol className="yg-items">
            {EVENTS.map((x) => (
              <li key={x.title} style={{ gridColumn: x.col }}>
                <span className="cr-when">{x.when}</span>
                <b>{x.title}</b>
                <p>{x.desc}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="kit">
          <div><h3>다뤄 본 기술</h3><ul className="kit-l">{skills.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h3>자격증</h3><ul className="kit-l">{certificates.map((s) => <li key={s}>{s}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}
