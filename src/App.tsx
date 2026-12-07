// 화면 조각을 위에서 아래 순서대로 조립합니다. 각 장면은 lab/ 폴더에 있습니다.
import { Career } from './lab/Career';
import { Hero } from './lab/Hero';
import { Others } from './lab/Others';
import { Sequora } from './lab/Sequora';
import { Contact, Nav } from './lab/Shell';
import { WebAccess } from './lab/WebAccess';

export default function App() {
  return (
    <>
      <a className="skip" href="#main">본문 바로가기</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Sequora />
        <WebAccess />
        <Career />
        <Others />
      </main>
      <Contact />
    </>
  );
}
