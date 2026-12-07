// 첫 화면: 이름과 한 문장. 바로 아래 프로젝트로 이어집니다.
import { profile } from '../data/profile';

export function Hero() {
  const { hero } = profile;
  return (
    <header className="hx" id="top">
      <div className="wrap">
        <h1 className="hx-name">{hero.title}<span>{hero.sub}</span></h1>
        <p className="hx-line">LLM 에이전트를 만들고 평가셋으로 하나씩 고쳐 나갑니다.</p>
        <div className="hx-row">
          <p className="hx-meta">{hero.lines[0]}<br />{hero.lines[1]}</p>
        </div>
        <a className="hx-go" href="#sequora">프로젝트 보기 <span aria-hidden="true">↓</span></a>
      </div>
    </header>
  );
}
