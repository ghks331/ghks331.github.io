// 숫자를 부드럽게 바꿔 보여 줍니다. 움직임 줄이기 설정이면 바로 바뀝니다.
import { useEffect, useRef, useState } from 'react';
import { gsap, reduceMotion } from '../motion/scroll';

export function useTweenNumber(target: number, duration = 0.7) {
  const [v, setV] = useState(target);
  const o = useRef({ v: target });
  useEffect(() => {
    if (reduceMotion()) { o.current.v = target; setV(target); return; }
    const tw = gsap.to(o.current, { v: target, duration, ease: 'power3.out', onUpdate: () => setV(o.current.v) });
    return () => { tw.kill(); };
  }, [target, duration]);
  return v;
}
