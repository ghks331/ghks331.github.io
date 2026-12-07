// 그 밖의 작업: 한 줄 목록. 누르면 펼쳐집니다. 글은 data/others.ts 그대로입니다.
import { useState } from 'react';
import { drone, othersIntro, smallProjects, ulleung } from '../data/others';
import { Frame } from '../components/common';

const ROWS = [
  { id: drone.id, title: drone.title, meta: drone.meta, desc: drone.desc, points: drone.points, img: drone.img },
  { id: ulleung.id, title: ulleung.title, meta: ulleung.meta, desc: ulleung.desc, points: ulleung.steps.map((s) => `${s.title}: ${s.desc}`) },
  ...smallProjects.map((p) => ({ id: p.title, title: p.title, meta: p.meta, desc: '', points: p.points })),
];

export function Others() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="sec" id="others" aria-labelledby="ot-t">
      <div className="wrap">
        <h2 className="sec-h" id="ot-t">{othersIntro.statement}</h2>
        <ul className="ot">
          {ROWS.map((r) => {
            const on = open === r.id;
            return (
              <li key={r.id} id={r.id} className={on ? 'on' : undefined}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : r.id)}>
                  <b>{r.title}</b>
                  <span>{r.meta}</span>
                  <i aria-hidden="true">{on ? '−' : '+'}</i>
                </button>
                {on && (
                  <div className="ot-body">
                    {r.img && <Frame img={r.img} />}
                    {r.desc && <p>{r.desc}</p>}
                    <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
