// 웹 접근성 프로젝트: 소개 → 파이프라인 → 데이터 수집(단계·라벨링·분할 방식 고르기) → LangGraph 직접 돌려 보기 → Tab 체험 → 결과
import { useState } from 'react';
import { webAccess } from '../data/projects';
import { CmpTable, Frame } from '../components/common';
import { StepStrip, fromSteps } from './StepStrip';
import { TabPlay } from './TabPlay';
import { WebRun } from './WebRun';

const { head, pipeline, part1, part2, part3 } = webAccess;

// 각 방식을 어떻게 시도했는지. 출처: 포트폴리오/프로젝트/HeartyBridge PDF 4쪽
// ("DOM 기반(= 사람이 직접 지정, 사용자 확인 2026-12-07) → VLM 화면분석 → YOLO 레이아웃분할 → LLM 단일 HTML 분할 → ML+휴리스틱 하이브리드")
const HOW: Record<string, string> = {
  '이미지만 보고 나누기': '화면 캡처를 YOLO 레이아웃 분할 모델에 넣어 영역을 나눴습니다.',
  'AI에게 화면 사진 주기': 'VLM에 화면 사진을 주고 영역을 나누게 했습니다.',
  '사람이 직접 지정': 'DOM 구조를 기준으로 페이지마다 사람이 영역을 직접 지정했습니다.',
  'AI가 코드 통째로 나누기': 'LLM에 HTML 전체를 넣고 영역별로 나누게 했습니다.',
  '채택 · 모델 + 규칙': '학습한 모델(YOLOv8l-seg)로 화면에서 영역을 찾고, 규칙으로 실제 HTML 코드 범위를 확정했습니다.',
};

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
            {row.cells[0].replace('채택 · ', '채택: ')}
          </button>
        ))}
      </div>
      <div className="sp-stack" aria-live="polite">
        {rows.map((row, i) => (
          <p key={row.cells[0]} className={`sp-a${row.pick ? ' pick' : ''}${i === sel ? ' on' : ''}`} aria-hidden={i !== sel}>
            <span className="sp-l">시도</span>{HOW[row.cells[0]]}
            <span className="sp-l">{row.pick ? '결과' : '문제'}</span>{row.pick ? row.cells[1].split('. ').slice(1).join('. ') || row.cells[1] : row.cells[1]}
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
