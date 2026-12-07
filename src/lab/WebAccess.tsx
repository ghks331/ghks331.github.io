// 웹 접근성 프로젝트: 소개 → 파이프라인 → 데이터 수집(단계·라벨링·분할 방식 고르기) → LangGraph 직접 돌려 보기 → Tab 체험 → 결과
import { useState } from 'react';
import { webAccess } from '../data/projects';
import { CmpTable, Frame } from '../components/common';
import { StepStrip, fromSteps } from './StepStrip';
import { TabPlay } from './TabPlay';
import { WebRun } from './WebRun';

const { head, pipeline, part1, part2, part3 } = webAccess;

// 화면 분할 방식 5가지를 시도한 순서대로. 출처:
// - 순서·최종 방식 동작: 포트폴리오/프로젝트/HeartyBridge PDF 2·4쪽
//   ("DOM 기반 → VLM 화면분석 → YOLO 레이아웃분할 → LLM 단일 HTML 분할 → ML+휴리스틱 하이브리드",
//    "바운딩박스 좌표를 브라우저 좌표계로 스케일링하고, 휴리스틱 규칙으로 최적 컨테이너를 선택해 seg-id 부여")
// - 20만 토큰: 같은 PDF 3쪽 / 541장 라벨링·성능을 크게 올리지 못함: 자소서_네이버.md (사용자 확인 2026-11-21)
// - DOM 기반 = 사람이 직접 지정: 사용자 확인 2026-12-07 / 문제 문구: data/projects.ts
type Try = { name: string; how: string[]; problem: string[]; pick?: boolean };
const TRIES: Try[] = [
  {
    name: 'DOM 기반',
    how: ['페이지의 DOM 구조를 기준으로 사람이 영역을 하나씩 직접 지정했습니다.'],
    problem: ['페이지마다 수작업이 필요해 다른 사이트로 넓힐 수 없었습니다.'],
  },
  {
    name: 'AI에게 화면 사진 주기',
    how: ['VLM에 웹페이지 화면 사진을 주고 의미 단위 영역으로 나누게 했습니다.'],
    problem: ['사진 기준으로 나눈 영역이 실제 코드 구조와 맞지 않았습니다.', '화면 읽기 프로그램이 읽는 순서와도 어긋났습니다.'],
  },
  {
    name: '이미지만 보고 나누기',
    how: ['쇼핑·교육 사이트 화면 541장(변형 이미지 포함)에 영역을 직접 표시했습니다.', 'YOLOv8·v11·v12, RF-DETR 같은 탐지 모델을 학습해 화면에서 영역을 찾게 했습니다.'],
    problem: ['큰 영역의 경계를 정확히 잡지 못했습니다.', '학습 설정을 바꿔 봐도 모델 성능을 크게 올리지 못했습니다.'],
  },
  {
    name: 'AI가 코드 통째로 나누기',
    how: ['LLM에 페이지 HTML 전체를 넣고 영역별로 나누게 했습니다.'],
    problem: ['출력된 코드가 중간에 끊겼습니다.', '페이지 HTML은 약 20만 토큰이었습니다.'],
  },
  {
    name: '모델 + 규칙',
    pick: true,
    how: ['학습한 모델(YOLOv8l-seg)로 화면에서 영역 위치를 찾았습니다.', '찾은 좌표를 브라우저 좌표로 맞추고, 규칙으로 실제 HTML 요소를 골라 영역 번호를 붙였습니다.'],
    problem: ['번호 붙은 영역 단위로 AI에 넣을 수 있게 됐습니다.', '새 사이트는 규칙 몇 개만 추가하면 됩니다.'],
  },
];

function SplitPick() {
  const [sel, setSel] = useState(TRIES.length - 1);
  return (
    <div className="sp">
      <p className="sp-q">화면 분할 방식 비교</p>
      <p className="sp-why">페이지 HTML이 약 20만 토큰이라 통째로 넣으면 느리고 비용이 크고 내용이 빠졌습니다. 그래서 의미 단위 영역으로 먼저 나누는 방법을 다섯 번 바꿔 가며 찾았습니다.</p>
      <div className="sp-chips" role="radiogroup" aria-label="화면 분할 방식">
        {TRIES.map((t, i) => (
          <button key={t.name} type="button" role="radio" aria-checked={i === sel}
            className={t.pick ? 'pick' : undefined} onClick={() => setSel(i)}>
            <span className="sp-n">{i + 1}</span>{t.name}
          </button>
        ))}
      </div>
      <div className="sp-stack" aria-live="polite">
        {TRIES.map((t, i) => (
          <div key={t.name} className={`sp-a${t.pick ? ' pick' : ''}${i === sel ? ' on' : ''}`} aria-hidden={i !== sel}>
            <p className="sp-h">{i + 1}번째 시도{t.pick ? ', 채택' : ''}</p>
            <div className="sp-row">
              <span className="sp-l">시도</span>
              <ul>{t.how.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="sp-row">
              <span className="sp-l bad">{t.pick ? '결과' : '문제'}</span>
              <ul>{t.problem.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            {!t.pick && <p className="sp-next">다음 시도: {TRIES[i + 1].name}</p>}
          </div>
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
            <div className="tbl" data-lenis-prevent><CmpTable table={part2.table} /></div>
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
