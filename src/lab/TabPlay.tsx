// 웹 접근성: 방문자가 직접 Tab을 눌러 원래 페이지와 개선 페이지에서 '찾는 정보'까지 몇 번 걸리는지 비교합니다.
// 두 페이지는 개선 방식(묶기·광고 접기·맨 위 요약)을 보여 주는 도식이고, 실제 측정값은 아래 숫자입니다(data/projects.ts).
import { useEffect, useRef, useState } from 'react';
import { webAccess } from '../data/projects';

type Stop = { label: string; kind: 'nav' | 'ad' | 'item' | 'goal' | 'group' | 'skip' };
const ORIGINAL: Stop[] = [
  ...['홈', '카테고리', '이벤트', '고객센터', '로그인', '장바구니', '마이페이지', '검색'].map((l) => ({ label: l, kind: 'nav' as const })),
  ...['광고 배너', '광고 배너', '광고 배너', '광고 배너'].map((l) => ({ label: l, kind: 'ad' as const })),
  ...['상품', '상품', '상품', '상품', '상품', '상품', '상품', '상품'].map((l) => ({ label: l, kind: 'item' as const })),
  { label: '찾는 정보', kind: 'goal' },
];
const IMPROVED: Stop[] = [
  { label: '페이지 요약', kind: 'skip' },
  { label: '메뉴 (8개 접힘)', kind: 'group' },
  { label: '광고 (4개 접힘)', kind: 'group' },
  { label: '상품 목록 (8개 접힘)', kind: 'group' },
  { label: '찾는 정보', kind: 'goal' },
];

function Page({ name, stops, at }: { name: string; stops: Stop[]; at: number }) {
  const reached = at >= stops.length - 1;
  const n = Math.min(at, stops.length - 1);
  return (
    <figure className={`tp-page${reached ? ' done' : ''}`}>
      <figcaption>
        <span>{name}</span>
        <b aria-live="polite">{at < 0 ? 0 : n + 1}번</b>
      </figcaption>
      <div className="tp-screen">
        {stops.map((s, i) => (
          <span key={i} className={`tp-s ${s.kind}${i === n && at >= 0 ? ' focus' : ''}${i < n ? ' past' : ''}`}>{s.label}</span>
        ))}
      </div>
      <p className="tp-state">{reached ? '찾는 정보에 도착' : at < 0 ? '대기' : '이동 중'}</p>
    </figure>
  );
}

export function TabPlay() {
  const [at, setAt] = useState(-1);
  const auto = useRef<number>();
  const max = ORIGINAL.length - 1;
  const press = () => setAt((a) => Math.min(max, a + 1));
  const run = () => {
    window.clearInterval(auto.current);
    auto.current = window.setInterval(() => setAt((a) => { if (a >= max) { window.clearInterval(auto.current); return a; } return a + 1; }), 110);
  };
  useEffect(() => () => window.clearInterval(auto.current), []);
  return (
    <div className="tp">
      <div className="tp-ctl">
        <button type="button" className="tp-key" onClick={press}><kbd>Tab</kbd> 누르기</button>
        <button type="button" onClick={run}>끝까지</button>
        <button type="button" onClick={() => { window.clearInterval(auto.current); setAt(-1); }}>처음부터</button>
        <span className="tp-note">도식이며 실제 페이지가 아닙니다</span>
      </div>
      <div className="tp-pages">
        <Page name="원래 페이지" stops={ORIGINAL} at={at} />
        <Page name="개선 페이지" stops={IMPROVED} at={at} />
      </div>
    </div>
  );
}

export function WebAccess() {
  const { head, part3 } = webAccess;
  return (
    <section className="sec" id="webaccess" aria-labelledby="wa-t">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-no">02</p>
          <div>
            <p className="award">{head.award}</p>
            <h2 id="wa-t">{head.title}</h2>
            <p className="sec-line">{head.lead.statement}</p>
            <ul className="tags">
              {head.meta.slice(0, 2).map((m) => <li key={m.label}>{m.value}</li>)}
            </ul>
          </div>
        </div>
        <h3 className="sub-h">화면 읽기 프로그램처럼 눌러 보기</h3>
        <TabPlay />
        <h3 className="sub-h">시각장애인 5명이 직접 써 본 결과</h3>
        <div className="wa-nums">
          {part3.charts.map((c) => (
            <div key={c.caption}>
              <p className="wa-big">{c.delta!.value}</p>
              <p className="wa-cap">{c.caption}</p>
              <p className="wa-sub">{c.delta!.note}</p>
            </div>
          ))}
        </div>
        <p className="fine">{part3.head.desc}</p>
      </div>
    </section>
  );
}
