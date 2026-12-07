// SEQUORA Part 3 옆 실험대: 모델과 파라미터 RAG를 직접 바꿔 보면 실제 측정한 정답률이 바뀝니다.
// 값 6개는 data/projects.ts의 SEQUORA Part 3 차트(테스트셋 46건) 그대로입니다.
import { useState } from 'react';
import { sequora } from '../data/projects';
import { useTweenNumber } from './useTween';

const { chart } = sequora.part3;
const MODELS = chart.groups.map((g) => ({
  name: (g.title ?? '').replace(' (최종)', ''),
  final: (g.title ?? '').includes('최종'),
  off: g.bars[0].percent,
  on: g.bars[1].percent,
}));

export function ScoreLab() {
  const [mi, setMi] = useState(0);
  const [rag, setRag] = useState(false);
  const [touched, setTouched] = useState(false);
  const m = MODELS[mi];
  const value = rag ? m.on : m.off;
  const shown = useTweenNumber(value);
  const touch = () => setTouched(true);

  return (
    <div className="lab" role="group" aria-labelledby="lab-t">
      <div className="lab-top">
        <p className="lab-t" id="lab-t">SEQUORA 정답률 실험대</p>
        <p className="lab-src">테스트셋 46건의 실제 측정값</p>
      </div>
      <div className="lab-ctl">
        <div className="seg" role="radiogroup" aria-label="모델">
          {MODELS.map((x, i) => (
            <button key={x.name} type="button" role="radio" aria-checked={i === mi}
              onClick={() => { setMi(i); touch(); }}>
              {x.name}
            </button>
          ))}
        </div>
        <button type="button" role="switch" aria-checked={rag} className={touched ? 'sw' : 'sw hint'}
          onClick={() => { setRag((r) => !r); touch(); }}>
          <span className="sw-k" aria-hidden="true" />
          파라미터 RAG
        </button>
      </div>
      <p className="lab-num" aria-live="polite">
        <span aria-hidden="true">{Math.round(shown)}</span>
        <span className="sr">{value}</span>
        <small>%</small>
      </p>
      <div className="lab-bar" aria-hidden="true">
        {MODELS.map((x, i) => (
          <i key={x.name} className="ghost" style={{ left: `${rag ? x.on : x.off}%`, opacity: i === mi ? 0 : 1 }} title={x.name} />
        ))}
        <b style={{ width: `${shown}%` }} />
      </div>
      <p className="lab-note">
        {m.final ? (rag ? '최종으로 고른 조합입니다.' : '파라미터 RAG를 켜 보세요.') : `RAG 전 ${m.off}%, 후 ${m.on}%. 최종 모델은 9B입니다.`}
      </p>
    </div>
  );
}
