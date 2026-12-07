// 경력: 끌어서 넘기는 가로 띠. 마우스로 끌거나 가로 스크롤, 키보드는 띠에 포커스 후 화살표로 이동합니다.
import { useRef } from 'react';
import { certificates, experiences, skills } from '../data/profile';

const startOf = (w: string) => { const m = w.match(/(\d{4})(?:\.(\d{2}))?/); return m ? +m[1] * 12 + (m[2] ? +m[2] - 1 : 0) : 0; };
const EVENTS = [...experiences].sort((a, b) => startOf(a.when) - startOf(b.when));

export function Career() {
  const strip = useRef<HTMLOListElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  return (
    <section className="sec" id="career" aria-labelledby="cr-t">
      <div className="wrap">
        <h2 className="sec-h" id="cr-t">경력과 활동</h2>
        <p className="fine">끌어서 넘겨 보세요.</p>
      </div>
      <ol
        className="cr"
        ref={strip}
        tabIndex={0}
        aria-label="경력 목록, 화살표 키로 넘기기"
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') return; drag.current = { x: e.clientX, left: strip.current!.scrollLeft }; strip.current!.setPointerCapture(e.pointerId); strip.current!.classList.add('drag'); }}
        onPointerMove={(e) => { if (drag.current) strip.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
        onPointerUp={() => { drag.current = null; strip.current!.classList.remove('drag'); }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') strip.current!.scrollBy({ left: 320, behavior: 'smooth' }); if (e.key === 'ArrowLeft') strip.current!.scrollBy({ left: -320, behavior: 'smooth' }); }}
      >
        {EVENTS.map((x) => (
          <li key={x.title}>
            <span className="cr-when">{x.when}</span>
            <b>{x.title}</b>
            <p>{x.desc}</p>
          </li>
        ))}
      </ol>
      <div className="wrap kit">
        <div><h3>다뤄 본 기술</h3><p>{skills.join(' · ')}</p></div>
        <div><h3>자격증</h3><p>{certificates.join(' · ')}</p></div>
      </div>
    </section>
  );
}
