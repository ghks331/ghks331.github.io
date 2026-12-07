// SEQUORA: 소개 → 에이전트 직접 돌려 보기 → 지시문 개선 단계 → LLM·코드 역할 분리 → RAG 개선 + 실험대
import { sequora } from '../data/projects';
import { AgentRun } from './AgentRun';
import { RoleSplit } from './RoleSplit';
import { ScoreLab } from './ScoreLab';
import { StepStrip, fromSteps } from './StepStrip';

const { head, part1, part2, part3 } = sequora;

export function Sequora() {
  return (
    <section className="sec" id="sequora" aria-labelledby="sq-t">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-no">01</p>
          <div>
            <h2 id="sq-t">{head.title}</h2>
            <p className="sec-line">{head.lead.statement}</p>
            <dl className="meta-l">
              {head.meta.map((m) => (
                <div key={m.label}><dt>{m.label}</dt><dd>{m.value.replace(/ · /g, ', ')}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part1.head.no}</p>
            <h3>{part1.head.title}</h3>
            <p>{part1.head.desc}</p>
          </div>
          <AgentRun />
          <ul className="pts">
            {part1.items.map((it) => <li key={it.title}><b>{it.title}</b>{it.desc}</li>)}
          </ul>
        </div>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part2.head.no}</p>
            <h3>{part2.head.title}</h3>
            <p>단계를 누르면 무엇을 시도했고 어디서 막혔는지 나옵니다.</p>
          </div>
          <StepStrip items={fromSteps(part2.steps)} initial={part2.steps.length - 1} />
          <h4 className="sub-h">LLM과 코드가 나눠 맡은 일</h4>
          <RoleSplit />
        </div>

        <div className="blk">
          <div className="blk-h">
            <p className="blk-k">{part3.head.no}</p>
            <h3>{part3.head.title}</h3>
            <p>{part3.head.desc}</p>
          </div>
          <div className="two">
            <StepStrip items={fromSteps(part3.steps)} cols={1} initial={0} />
            <ScoreLab />
          </div>
          <p className="fine">{part3.extra.desc}</p>
        </div>
      </div>
    </section>
  );
}
