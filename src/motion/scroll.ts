// scrolline 엔진(engine/scroll.js)과 같은 스크롤 방식: Lenis 부드러운 스크롤 + GSAP ScrollTrigger scrub.
// 움직임 줄이기 설정이거나 좁은 화면이면 연출을 켜지 않고, 내용은 세로로 쌓인 정적 화면으로 둡니다.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** 연출을 켜는 조건. 이 조건이 아니면 각 장면은 정적 레이아웃으로 남습니다. */
export const MOTION_MQ = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || reduceMotion()) return;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** 고정된 가로 장면 안의 요소에 키보드 포커스가 가면, 그 요소가 보이는 스크롤 위치로 이동합니다. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 0.8 });
  else window.scrollTo({ top: y });
}

export { gsap, ScrollTrigger };
