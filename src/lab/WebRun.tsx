// 웹 접근성 LangGraph를 직접 돌려 보는 장면. 영역 종류를 고르면 토큰이 흐름을 따라가고,
// Judge 검사 노드에서는 방문자가 검사관이 되어 합격·불합격을 직접 고릅니다. 불합격이면 변환 노드로 되돌아갑니다.
// 노드 설명과 분기 문구는 data/flows.ts의 webFlow 그대로입니다.
import { useEffect, useRef, useState } from 'react';
import { webFlow } from '../data/flows';
import { gsap, reduceMotion } from '../motion/scroll';

type Key = 'router' | 'list' | 'lec' | 'judge1' | 'judge2' | 'aria' | 'judge3' | 'end';
const W = 160;
const H = 52;
const NODES: { key: Key; label: string; x: number; y: number }[] = [
  { key: 'router', label: '변환 유형 판단', x: 370, y: 20 },
  { key: 'list', label: '목록·메뉴 구조 변환', x: 115, y: 130 },
  { key: 'lec', label: '강의 상세 변환', x: 625, y: 130 },
  { key: 'judge1', label: 'Judge 검사', x: 115, y: 250 },
  { key: 'judge2', label: 'Judge 검사', x: 625, y: 250 },
  { key: 'aria', label: '접근성 마무리', x: 370, y: 350 },
  { key: 'judge3', label: 'Judge 검사', x: 370, y: 460 },
  { key: 'end', label: '종료', x: 680, y: 460 },
];
const AI: Key[] = ['router', 'list', 'lec', 'aria'];
const JUDGE: Key[] = ['judge1', 'judge2', 'judge3'];
type Edge = { from: Key; to: Key; d: string; label?: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end' } };
const EDGES: Edge[] = [
  { from: 'router', to: 'list', d: 'M420 72 C420 100,195 100,195 128', label: { x: 300, y: 96, text: 'structure' } },
  { from: 'router', to: 'lec', d: 'M480 72 C480 100,705 100,705 128', label: { x: 600, y: 96, text: 'lec' } },
  { from: 'router', to: 'end', d: 'M530 46 L880 46 Q895 46 895 61 L895 471 Q895 486 880 486 L842 486', label: { x: 712, y: 38, text: 'none (토큰 1,000 미만)' } },
  { from: 'list', to: 'judge1', d: 'M195 182 L195 248' },
  { from: 'judge1', to: 'list', d: 'M115 276 C62 276,62 156,113 156', label: { x: 58, y: 220, text: 'no', anchor: 'end' } },
  { from: 'lec', to: 'judge2', d: 'M705 182 L705 248' },
  { from: 'judge2', to: 'lec', d: 'M785 276 C838 276,838 156,787 156', label: { x: 842, y: 220, text: 'no', anchor: 'start' } },
  { from: 'judge1', to: 'aria', d: 'M195 302 C195 376,330 376,368 376', label: { x: 236, y: 362, text: 'yes' } },
  { from: 'judge2', to: 'aria', d: 'M705 302 C705 376,570 376,532 376', label: { x: 664, y: 362, text: 'yes' } },
  { from: 'aria', to: 'judge3', d: 'M450 402 L450 458' },
  { from: 'judge3', to: 'aria', d: 'M370 486 C318 486,318 392,368 392', label: { x: 312, y: 446, text: 'no', anchor: 'end' } },
  { from: 'judge3', to: 'end', d: 'M530 486 L678 486', label: { x: 604, y: 478, text: 'yes' } },
];
const SCENARIOS: { name: string; first: Key }[] = [
  { name: '목록·메뉴 영역', first: 'list' },
  { name: '강의 카드 영역', first: 'lec' },
  { name: '짧은 영역 (토큰 1,000 미만)', first: 'end' },
];
const NEXT: Partial<Record<Key, Key>> = { list: 'judge1', lec: 'judge2', aria: 'judge3' };
const ON_YES: Partial<Record<Key, Key>> = { judge1: 'aria', judge2: 'aria', judge3: 'end' };
const ON_NO: Partial<Record<Key, Key>> = { judge1: 'list', judge2: 'lec', judge3: 'aria' };
const KEYWORD: Record<Key, string> = {
  router: '', list: '목록·메뉴', lec: '강의 상세', judge1: 'Judge', judge2: 'Judge', judge3: 'Judge', aria: '접근성 마무리', end: '종료',
};
const node = (k: Key) => NODES.find((n) => n.key === k)!;
const center = (k: Key) => ({ x: node(k).x + W / 2, y: node(k).y + H / 2 });
const why = (from: Key, to: Key) => (from === 'end' ? '' : webFlow[from].branches?.find((b) => b.includes(KEYWORD[to])) ?? '');
const LIMIT = 5; // flows.ts: 재귀 한도 5
const title = (k: Key) => (k === 'end' ? '종료' : webFlow[k].title);

export function WebRun() {
  const [si, setSi] = useState(-1);
  const [hist, setHist] = useState<Key[]>([]);
  const [look, setLook] = useState<Key | null>(null);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState(0); // 같은 버튼을 연달아 눌러도 다시 시작하도록 실행 번호를 둡니다
  const token = useRef<SVGCircleElement>(null);
  const timer = useRef<number>();
  const cur = hist[hist.length - 1] ?? null;
  const judging = cur !== null && JUDGE.includes(cur);
  const done = cur === 'end';

  useEffect(() => {
    if (!cur || !token.current) return;
    const c = center(cur);
    if (reduceMotion()) gsap.set(token.current, { attr: { cx: c.x, cy: c.y } });
    else gsap.to(token.current, { attr: { cx: c.x, cy: c.y }, duration: 0.45, ease: 'power2.inOut' });
  }, [hist.length, cur]);

  // 자동 진행: Judge 노드와 종료에서는 멈춤
  useEffect(() => {
    if (!cur || judging || done) return;
    const next = cur === 'router' ? SCENARIOS[si].first : NEXT[cur];
    if (!next) return;
    timer.current = window.setTimeout(() => setHist((h) => [...h, next]), reduceMotion() ? 250 : 800);
    return () => window.clearTimeout(timer.current);
  }, [cur, judging, done, si, hist.length, run]);

  const visits: Partial<Record<Key, number>> = {};
  hist.forEach((k) => { visits[k] = (visits[k] ?? 0) + 1; });

  const start = (i: number) => {
    window.clearTimeout(timer.current);
    setSi(i);
    setFailed(false);
    setHist(['router']);
    setRun((r) => r + 1);
    if (token.current) gsap.set(token.current, { attr: center('router') });
  };
  const judge = (ok: boolean) => {
    if (!cur) return;
    // 같은 Judge에서 5번째 검사까지 불합격이면 더 돌리지 않고 오류로 끝냅니다.
    if (!ok && (visits[cur] ?? 0) >= LIMIT) {
      setFailed(true);
      setHist((h) => [...h, 'end']);
      return;
    }
    const next = (ok ? ON_YES : ON_NO)[cur];
    if (next) setHist((h) => [...h, next]);
  };

  const used = new Set(hist.slice(1).map((k, i) => `${hist[i]}>${k}`));
  const lastEdge = hist.length > 1 ? `${hist[hist.length - 2]}>${cur}` : '';

  return (
    <div className="run wa">
      <div className="run-ctl" role="group" aria-label="변환할 영역 고르기">
        {SCENARIOS.map((s, i) => (
          <button key={s.name} type="button" className={i === si ? 'on' : undefined} onClick={() => start(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="run-stage">
        <div className="run-graph">
          <svg viewBox="0 0 920 530" role="group" aria-label="접근성 변환 LangGraph. 노드를 누르면 설명이 나옵니다.">
            <defs>
              <marker id="wa-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className="run-ah" />
              </marker>
            </defs>
            {EDGES.map((e) => {
              const id = `${e.from}>${e.to}`;
              return (
                <g key={id} className={`${used.has(id) ? 'run-hot' : ''}${id === lastEdge ? ' run-last' : ''}`}>
                  <path d={e.d} className="run-e" markerEnd="url(#wa-ah)" />
                  {e.label && <text x={e.label.x} y={e.label.y} textAnchor={e.label.anchor ?? 'middle'} className="run-el">{e.label.text}</text>}
                </g>
              );
            })}
            {NODES.map((n) => {
              const kind = JUDGE.includes(n.key) ? 'judge' : AI.includes(n.key) ? 'ai' : 'end';
              return (
                <g key={n.key} className={`run-n ${kind}${visits[n.key] ? ' seen' : ''}${cur === n.key ? ' cur' : ''}${look === n.key ? ' look' : ''}${failed && n.key === 'end' ? ' fail' : ''}`}
                  role="button" tabIndex={0} aria-label={`${n.label} 설명 보기`}
                  onClick={() => setLook(n.key)}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setLook(n.key); } }}>
                  <rect x={n.x} y={n.y} width={W} height={H} rx={kind === 'end' ? 26 : 8} />
                  <text x={n.x + W / 2} y={n.y + H / 2 + 5} textAnchor="middle">{n.label}</text>
                  {(visits[n.key] ?? 0) > 1 && (
                    <g className="run-cnt">
                      <circle cx={n.x + W - 4} cy={n.y + 4} r="11" />
                      <text x={n.x + W - 4} y={n.y + 8} textAnchor="middle">{visits[n.key]}</text>
                    </g>
                  )}
                </g>
              );
            })}
            <circle ref={token} className="run-tok" pointerEvents="none" r="9" cx={center('router').x} cy={center('router').y} opacity={cur ? 1 : 0} />
          </svg>
        </div>
        <div className="run-side" data-lenis-prevent>
          {look && (
            <div className="run-look">
              <button type="button" className="run-x" aria-label="설명 닫기" onClick={() => setLook(null)}>×</button>
              <b>{title(look)}</b>
              {look === 'end'
                ? <p>변환을 마치고 흐름을 끝냅니다.</p>
                : <>
                    <p>{webFlow[look].desc}</p>
                    {webFlow[look].branches && <ul>{webFlow[look].branches!.map((b) => <li key={b}>{b}</li>)}</ul>}
                  </>}
            </div>
          )}
          {!cur && !look && <p className="run-empty">위에서 영역 종류를 고르면 그래프가 움직입니다. Judge 검사에서는 직접 합격·불합격을 골라 보세요.</p>}
          {judging && cur && (
            <div className="run-human">
              <p>{webFlow[cur].desc}</p>
              <p className="run-try">검사 {visits[cur]} / {LIMIT}회{visits[cur] === LIMIT ? '. 이번에도 불합격이면 오류로 끝납니다.' : ''}</p>
              <div className="run-yn">
                <button type="button" onClick={() => judge(true)} autoFocus>합격 (yes)</button>
                <button type="button" className="no" onClick={() => judge(false)}>불합격 (no)</button>
              </div>
            </div>
          )}
          <ol className="run-log" aria-live="polite">
            {hist.map((k, i) => ({ k, i })).reverse().map(({ k, i }) => (
              <li key={i} className={i === hist.length - 1 ? 'now' : undefined}>
                {i > 0 && (failed && k === 'end' && i === hist.length - 1
                  ? <span className="why err">no, 재귀 한도 {LIMIT}회 도달</span>
                  : <span className="why">{why(hist[i - 1], k) || (hist[i - 1] === 'router' ? webFlow.router.branches![2] : '')}</span>)}
                <b>{failed && k === 'end' && i === hist.length - 1 ? '종료 (오류)' : title(k)}</b>
              </li>
            ))}
          </ol>
          {done && failed && (
            <div className="run-err" role="alert">
              <b>GraphRecursionError</b>
              <p>{title(hist[hist.length - 2])}에서 {LIMIT}번 모두 불합격해 변환을 멈췄습니다.</p>
            </div>
          )}
          {done && !failed && <p className="run-done">종료까지 왔습니다. 다른 영역도 넣어 보세요.</p>}
        </div>
      </div>
    </div>
  );
}
