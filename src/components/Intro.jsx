// 첫 방문 인트로: 두 짝 미닫이문(슬라이딩 도어)이 닫혀 있다가 양옆으로 스르륵 밀려 열리며 사이트가 보입니다.
// 위쪽 레일을 따라 왼쪽 문은 왼쪽으로, 오른쪽 문은 오른쪽으로 미끄러져 들어가요.
// 한 번 본 뒤(같은 탭)에는 다시 나오지 않고, 화면을 누르면 바로 건너뜁니다. 움직임 줄이기 설정이면 생략합니다.
import { useEffect, useState } from 'react';

const KEY = 'tone-and-room:intro-seen';

function shouldShow() {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  } catch {
    return false;
  }
}

function Mark() {
  return (
    <div className="intro-mark">
      <p className="intro-sub">나만의 취향으로 완성하는 단 하나의 공간.</p>
    </div>
  );
}

function Door({ side }) {
  return (
    <div className={`intro-half ${side}`}>
      <div className="intro-inner"><Mark /></div>
      {/* 문짝 테두리와 손잡이 */}
      <span className="door-panel" />
      <span className="door-handle" />
    </div>
  );
}

export default function Intro() {
  const [stage, setStage] = useState(() => (shouldShow() ? 'show' : 'done'));

  useEffect(() => {
    if (stage !== 'show') return undefined;
    sessionStorage.setItem(KEY, '1');
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => setStage('split'), 1000);
    const t2 = setTimeout(() => setStage('done'), 2300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
    // 처음 한 번만 타이머를 겁니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage === 'done') {
      document.body.style.overflow = '';
      return undefined;
    }
    // 아무 키나 눌러도 건너뛰어요
    const skip = () => setStage('done');
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [stage]);

  if (stage === 'done') return null;
  return (
    <div className={`intro ${stage}`} onClick={() => setStage('done')} aria-hidden="true">
      <Door side="left" />
      <Door side="right" />
      <span className="intro-rail" aria-hidden="true" />
      <span className="intro-skip">건너뛰기 →</span>
    </div>
  );
}
