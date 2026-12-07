// SEQUORA 에이전트를 직접 돌려 보는 장면. 요청 종류를 고르면 토큰이 노드를 따라 움직이고,
// 사람이 답해야 하는 단계(되묻기·승인·사람 검토)에서는 멈춰서 방문자가 직접 버튼을 눌러야 이어집니다.
// 노드 배치·화살표는 components/SequoraGraph.tsx, 단계 설명과 분기 문구는 data/flows.ts 그대로입니다.
import { useEffect, useRef, useState } from 'react';
import { sequoraFlow } from '../data/flows';
import { EDGES, H, NODES, W } from '../components/SequoraGraph';
import { gsap, reduceMotion } from '../motion/scroll';

type Key = keyof typeof sequoraFlow;
const SCENARIOS: { name: string; path: Key[] }[] = [
  { name: '정상 요청', path: ['receive', 'interpret', 'lookup', 'draft', 'validate', 'approve', 'submit', 'inspect', 'waitexec', 'inspect', 'record'] },
  { name: '빠진 정보가 있는 요청', path: ['receive', 'interpret', 'clarify', 'interpret', 'lookup', 'draft', 'validate', 'approve', 'submit', 'inspect', 'record'] },
  { name: '같은 규칙 위반 3회', path: ['receive', 'interpret', 'lookup', 'draft', 'validate', 'draft', 'validate', 'draft', 'validate', 'manual', 'draft', 'validate', 'approve', 'submit', 'inspect', 'record'] },
];
// 사람이 눌러야 넘어가는 단계와 버튼 이름
const HUMAN: Partial<Record<Key, string>> = { clarify: '답변 보내기', approve: '승인하기', manual: '검토 끝내기' };
const KEYWORD: Record<string, string> = {
  interpret: '요청 해석', clarify: '되묻기', lookup: '데이터 조회', draft: '실행 설정', validate: '규칙 검사', approve: '사람 승인',
  manual: '사람 검토', submit: '실행 제출', inspect: '상태 확인', waitexec: '실행 대기', record: '기록', diagnose: '오류 진단',
};
const node = (k: string) => NODES.find((n) => n.key === k)!;
const center = (k: string) => ({ x: node(k).x + W / 2, y: node(k).y + H / 2 });
/** 다음 단계로 가는 이유: flows.ts의 분기 문구 중 다음 노드 이름이 들어간 것 */
const why = (from: Key, to: Key) => sequoraFlow[from].branches?.find((b) => b.includes(KEYWORD[to])) ?? '';

export function AgentRun() {
  const [si, setSi] = useState(0);
  const [step, setStep] = useState(-1); // 현재 path 위치, -1 = 시작 전
  const [waiting, setWaiting] = useState(false);
  const [look, setLook] = useState<Key | null>(null);
  const [run, setRun] = useState(0); // 같은 버튼을 연달아 눌러도 다시 시작하도록 실행 번호를 둡니다
  const token = useRef<SVGCircleElement>(null);
  const timer = useRef<number>();
  const path = SCENARIOS[si].path;
  const cur = step >= 0 ? path[step] : null;
  const done = step === path.length - 1;

  // 토큰 이동
  useEffect(() => {
    if (!cur || !token.current) return;
    const c = center(cur);
    if (reduceMotion()) gsap.set(token.current, { attr: { cx: c.x, cy: c.y } });
    else gsap.to(token.current, { attr: { cx: c.x, cy: c.y }, duration: 0.45, ease: 'power2.inOut' });
  }, [cur]);

  // 자동 진행: 사람 단계에서는 멈춤
  useEffect(() => {
    if (step < 0 || done) return;
    if (cur && HUMAN[cur]) { setWaiting(true); return; }
    timer.current = window.setTimeout(() => setStep((s) => s + 1), reduceMotion() ? 250 : 750);
    return () => window.clearTimeout(timer.current);
  }, [step, cur, done, run]);

  const start = (i: number) => {
    window.clearTimeout(timer.current);
    setSi(i);
    setWaiting(false);
    setStep(0);
    setRun((r) => r + 1);
    if (token.current) gsap.set(token.current, { attr: center('receive') });
  };
  const human = () => { setWaiting(false); setStep((s) => s + 1); };

  const visits: Record<string, number> = {};
  path.slice(0, step + 1).forEach((k) => { visits[k] = (visits[k] ?? 0) + 1; });
  const log = path.slice(0, step + 1).map((k, i) => ({ k, i, title: sequoraFlow[k].title, reason: i > 0 ? why(path[i - 1], k) : '' }));

  return (
    <div className="run">
      <div className="run-ctl" role="group" aria-label="요청 종류 고르기">
        {SCENARIOS.map((s, i) => (
          <button key={s.name} type="button" className={i === si && step >= 0 ? 'on' : undefined} onClick={() => start(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="run-stage">
        <div className="run-graph">
          <svg viewBox="0 0 1260 430" role="group" aria-label="SEQUORA 처리 흐름. 노드를 누르면 설명이 나옵니다.">
            <defs>
              <marker id="ra" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className="run-ah" />
              </marker>
            </defs>
            {EDGES.map((e, i) => (
              <g key={i}>
                <path d={e.d} className="run-e" markerEnd="url(#ra)" markerStart={e.both ? 'url(#ra)' : undefined} />
                {e.label && <text x={e.label.x} y={e.label.y} textAnchor={e.label.anchor} className="run-el">{e.label.text}</text>}
              </g>
            ))}
            {NODES.map((n) => (
              <g key={n.key} className={`run-n ${n.kind}${visits[n.key] ? ' seen' : ''}${cur === n.key ? ' cur' : ''}${look === n.key ? ' look' : ''}`}
                role="button" tabIndex={0} aria-label={`${n.label} 설명 보기`}
                onClick={() => setLook(n.key as Key)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLook(n.key as Key); } }}>
                <rect x={n.x} y={n.y} width={W} height={H} rx="8" />
                <text x={n.x + W / 2} y={n.y + H / 2 + 5} textAnchor="middle">{n.label}</text>
                {visits[n.key] > 1 && (
                  <g className="run-cnt">
                    <circle cx={n.x + W - 4} cy={n.y + 4} r="11" />
                    <text x={n.x + W - 4} y={n.y + 8} textAnchor="middle">{visits[n.key]}</text>
                  </g>
                )}
              </g>
            ))}
            <circle ref={token} className="run-tok" pointerEvents="none" r="9" cx={center('receive').x} cy={center('receive').y} opacity={step < 0 ? 0 : 1} />
          </svg>
        </div>
        <div className="run-side" data-lenis-prevent>
          {look && (
            <div className="run-look">
              <button type="button" className="run-x" aria-label="설명 닫기" onClick={() => setLook(null)}>×</button>
              <b>{sequoraFlow[look].title}</b>
              <p>{sequoraFlow[look].desc}</p>
              {sequoraFlow[look].branches && <ul>{sequoraFlow[look].branches!.map((b) => <li key={b}>{b}</li>)}</ul>}
              {sequoraFlow[look].note && <p className="fine">{sequoraFlow[look].note}</p>}
            </div>
          )}
          {step < 0 && !look && <p className="run-empty">위에서 요청 종류를 고르면 에이전트가 움직입니다. 노드를 누르면 그 단계를 어떻게 만들었는지 볼 수 있습니다.</p>}
          {waiting && cur && (
            <div className="run-human">
              <p>{sequoraFlow[cur].desc}</p>
              <button type="button" onClick={human} autoFocus>{HUMAN[cur]}</button>
            </div>
          )}
          <ol className="run-log" aria-live="polite">
            {log.slice().reverse().map((l) => (
              <li key={l.i} className={l.i === step ? 'now' : undefined}>
                {l.reason && <span className="why">{l.reason}</span>}
                <b>{l.title}</b>
              </li>
            ))}
          </ol>
          {done && <p className="run-done">기록까지 끝났습니다. 다른 요청도 돌려 보세요.</p>}
        </div>
      </div>
    </div>
  );
}
