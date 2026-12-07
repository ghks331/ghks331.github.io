// 상단 메뉴와 연락처
import { useState } from 'react';
import { profile } from '../data/profile';

export function Nav() {
  return (
    <nav className="nv" aria-label="주요 메뉴">
      <a className="nv-logo" href="#top">이주환</a>
      <ul>
        <li><a href="#sequora">SEQUORA</a></li>
        <li><a href="#webaccess">웹 접근성</a></li>
        <li className="hide-sm"><a href="#career">경력</a></li>
        <li className="hide-sm"><a href="#others">그 밖의 작업</a></li>
        <li><a className="nv-cta" href="#contact">연락하기</a></li>
      </ul>
    </nav>
  );
}

export function Contact() {
  const { email, footer } = profile;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* 복사가 막힌 브라우저는 메일 링크로 */ }
  };
  return (
    <footer className="ct" id="contact">
      <div className="wrap">
        <h2 className="sec-h">연락하기</h2>
        <div className="ct-row">
          <a className="ct-mail" href={`mailto:${email}`}>{email}</a>
          <button type="button" onClick={copy}>{copied ? '복사됨' : '주소 복사'}</button>
        </div>
        <div className="ct-foot"><span>{footer.copyright}</span><span>{footer.note}</span></div>
      </div>
    </footer>
  );
}
