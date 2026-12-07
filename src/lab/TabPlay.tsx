// 웹 접근성: 방문자가 직접 Tab을 눌러 원래 페이지와 개선 페이지에서 '찾는 정보'까지 몇 번 걸리는지 비교합니다.
// 두 페이지는 개선 방식(묶기·광고 접기·맨 위 요약)을 보여 주는 도식이고, 실제 측정값은 아래 숫자입니다(data/projects.ts).
import { useEffect, useRef, useState } from 'react';

type Stop = { label: string; kind: 'nav' | 'ad' | 'item' | 'goal' | 'group' | 'sum' };
const ORIGINAL: Stop[] = [
  ...['홈', '카테고리', '이벤트', '고객센터', '로그인', '장바구니', '마이페이지', '검색'].map((l) => ({ label: l, kind: 'nav' as const })),
  ...['광고 배너', '광고 배너', '광고 배너', '광고 배너'].map((l) => ({ label: l, kind: 'ad' as const })),
  ...['상품', '상품', '상품', '상품', '상품', '상품', '상품', '상품'].map((l) => ({ label: l, kind: 'item' as const })),
  { label: '찾는 정보', kind: 'goal' },
];
const IMPROVED: Stop[] = [
  { label: '페이지 요약', kind: 'sum' },
  { label: '메뉴 (8개 접힘)', kind: 'group' },
  { label: '광고 (4개 접힘)', kind: 'group' },
  { label: '상품 목록 (8개 접힘)', kind: 'group' },
  { label: '찾는 정보', kind: 'goal' },
];

function Page({ name, stops, at, note }: { name: string; stops: Stop[]; at: number; note: string }) {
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
      <p className="tp-legend">{note}</p>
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
        <Page name="원래 페이지" stops={ORIGINAL} at={at} note="메뉴, 광고, 상품을 하나씩 모두 지나갑니다." />
        <Page name="개선 페이지" stops={IMPROVED} at={at} note="맨 위 페이지 요약을 먼저 듣고, 비슷한 내용은 묶고 광고는 접어 둡니다." />
      </div>
    </div>
  );
}
