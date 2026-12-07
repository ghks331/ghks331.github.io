// 경력과 활동: 같은 모양의 행으로 나열합니다(기간, 이름, 한 줄 설명). 문구는 data/profile.ts 그대로입니다.
import { certificates, experiences, skills } from '../data/profile';

export function Career() {
  return (
    <section className="sec" id="career" aria-labelledby="cr-t">
      <div className="wrap">
        <h2 className="sec-h" id="cr-t">경력과 활동</h2>
        <ul className="cr">
          {experiences.map((x) => (
            <li key={x.title}>
              <span className="cr-when">{x.when}</span>
              <b>{x.title}</b>
              <p>{x.desc.replace(/ · /g, ', ')}</p>
            </li>
          ))}
        </ul>
        <div className="kit">
          <div><h3>다뤄 본 기술</h3><ul className="kit-l">{skills.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h3>자격증</h3><ul className="kit-l">{certificates.map((s) => <li key={s}>{s}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}
