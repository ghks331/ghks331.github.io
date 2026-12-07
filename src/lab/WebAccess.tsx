// 웹 접근성 프로젝트: 소개 → 파이프라인 → 데이터 수집(단계·라벨링·분할 방식 고르기) → LangGraph 직접 돌려 보기 → Tab 체험 → 결과
import { useState } from 'react';
import { webAccess } from '../data/projects';
import { CmpTable, Frame } from '../components/common';
import { StepStrip, fromSteps } from './StepStrip';
import { TabPlay } from './TabPlay';
import { WebRun } from './WebRun';

const { head, pipeline, part1, part2, part3 } = webAccess;

function SplitPick() {
  const rows = part1.table.rows;
  const [sel, setSel] = useState(rows.findIndex((r) => r.pick));
  return (
    <div className="sp">
      <p className="sp-q">{part1.table.caption}</p>
      <div className="sp-chips" role="radiogroup" aria-label={part1.table.caption}>
        {rows.map((row, i) => (
          <button key={row.cells[0]} type="button" role="radio" aria-checked={i === sel}
            className={row.pick ? 'pick' : undefined} onClick={() => setSel(i)}>
            {row.cells[0]}
          </button>
        ))}
      </div>
      <div className="sp-stack" aria-live="polite">
        {rows.map((row, i) => (
          <p key={row.cells[0]} className={`sp-a${row.pick ? ' pick' : ''}${i === sel ? ' on' : ''}`} aria-hidden={i !== sel}>
            <b>{row.pick ? '채택한 이유' : '문제'}</b>{row.cells[1]}
          </p>
        ))}
      </div>
    </div>
  );
}

export function WebAccess() {
  return (
    <section className="sec" id="webaccess" aria-labelledby="wa-t">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-no">02</p>
          <div>
            <p className="award">{head.award!.replace(' · ', ', ')}</p>
            <h2 id="wa-t">{head.title}</h2>
            <p className="sec-line">{head.lead.statement}</p>
            <dl className="meta-l">
              {head.meta.map((m) => (
                <div key={m.label}><dt>{m.label}</dt><dd>{m.value.replace(/ · /g, ', ')}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <figure className="pipe">
          <Frame img={pipeline.img} />
          <figcaption className="fine">{pipeline.caption}</figcaption>
        </figure>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part1.head.no}</p>
            <h3>{part1.head.title}</h3>
            <p>{part1.head.desc}</p>
          </div>
          <StepStrip items={fromSteps(part1.steps)} initial={1} />
          <div className="two">
            <figure className="pipe">
              <Frame img={part1.labeling.img} />
              <figcaption className="fine">{part1.labeling.caption}</figcaption>
            </figure>
            <SplitPick />
          </div>
        </div>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part2.head.no}</p>
            <h3>{part2.head.title}</h3>
            <p>{part2.head.desc}</p>
          </div>
          <StepStrip items={fromSteps(part2.steps)} initial={part2.steps.length - 1} />
          <h4 className="sub-h">{part2.flow.title}</h4>
          <WebRun />
          <details className="more">
            <summary>{part2.why.title}</summary>
            <p>{part2.why.desc}</p>
            <div className="tbl"><CmpTable table={part2.table} /></div>
          </details>
        </div>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part3.head.no}</p>
            <h3>{part3.head.title}</h3>
            <p>{part3.head.desc}</p>
          </div>
          <h4 className="sub-h">화면 읽기 프로그램처럼 눌러 보기</h4>
          <TabPlay />
          <div className="wa-nums">
            {part3.charts.map((c) => (
              <div key={c.caption}>
                <p className="wa-big">{c.delta!.value}</p>
                <p className="wa-cap">{c.caption}</p>
                <p className="wa-sub">{c.delta!.note}</p>
              </div>
            ))}
          </div>
          <p className="fine">{part3.note}</p>
        </div>
      </div>
    </section>
  );
}
