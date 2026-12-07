// 첫 화면: 이름, 한 문장, 바로 만져 볼 수 있는 실험대
import { profile } from '../data/profile';
import { ScoreLab } from './ScoreLab';

export function Hero() {
  const { hero } = profile;
  return (
    <header className="hx" id="top">
      <div className="wrap hx-grid">
        <div className="hx-l">
          <h1 className="hx-name">{hero.title}<span>{hero.sub}</span></h1>
          <p className="hx-line">한 번에 하나만 바꾸고, 점수로 확인합니다.</p>
          <p className="hx-meta">{hero.lines[0]} · {hero.lines[1]}</p>
        </div>
        <ScoreLab />
      </div>
    </header>
  );
}
