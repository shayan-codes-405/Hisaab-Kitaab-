import React, { useEffect, useState } from 'react';

/**
 * Post-Sign-In Welcome Transition Overlay (Portfolio Midnight Navy + HK Hexagon).
 * Plays smoothly right after authentication succeeds before revealing the workspace.
 */
export const SplashPreloader = ({ user, onFinish }) => {
  const [step, setStep] = useState(0); // 0=init, 1=wordmark, 2=hk-hexagon+welcome, 3=exit, 4=done

  useEffect(() => {
    const t0 = setTimeout(() => setStep(1), 30);
    const t1 = setTimeout(() => setStep(2), 520);
    const t2 = setTimeout(() => setStep(3), 1750);
    const t3 = setTimeout(() => {
      setStep(4);
      if (onFinish) onFinish();
    }, 2180);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onFinish]);

  if (step === 4) return null;

  const showWordmark = step >= 1;
  const showHexagon = step >= 2;
  const isExiting = step === 3;
  const displayName = user?.full_name || user?.username || '';

  return (
    <div
      className={`hk-splash-overlay ${isExiting ? 'hk-splash-exit' : ''}`}
      aria-label="Welcome to HisabKitab"
    >
      <div className="hk-splash-glow" />

      <div className="hk-splash-stack">
        {/* Top Row: Hexagon SVG + HK Monogram */}
        <div
          className="hk-splash-hex-box"
          style={{
            opacity: showHexagon ? 1 : 0,
            transform: showHexagon ? 'scale(1)' : 'scale(0.84)',
            transition: 'opacity 0.4s ease, transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          <svg
            width="124"
            height="124"
            viewBox="0 0 140 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon
              points="70,12 120,41 120,99 70,128 20,99 20,41"
              stroke="#E2E8F0"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 380,
                strokeDashoffset: showHexagon ? 0 : 380,
                transition: 'stroke-dashoffset 0.72s cubic-bezier(0.45, 0, 0.15, 1)'
              }}
            />
            <line
              x1="15"
              y1="34"
              x2="63"
              y2="6"
              stroke="#60A5FA"
              strokeWidth="2.6"
              strokeLinecap="round"
              style={{
                strokeDasharray: 80,
                strokeDashoffset: showHexagon ? 0 : 80,
                transition: 'stroke-dashoffset 0.44s ease-out 0.18s'
              }}
            />
            <line
              x1="77"
              y1="134"
              x2="125"
              y2="106"
              stroke="#60A5FA"
              strokeWidth="2.6"
              strokeLinecap="round"
              style={{
                strokeDasharray: 80,
                strokeDashoffset: showHexagon ? 0 : 80,
                transition: 'stroke-dashoffset 0.44s ease-out 0.28s'
              }}
            />
          </svg>

          <div
            className="hk-splash-monogram"
            style={{
              opacity: showHexagon ? 1 : 0,
              transform: showHexagon ? 'scale(1)' : 'scale(0.8)',
              transition: 'opacity 0.35s ease 0.22s, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.22s'
            }}
          >
            HK
          </div>
        </div>

        {/* Bottom Row: HisabKitab + Welcome Back Greeting (Zero Overlap) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            opacity: showWordmark ? 1 : 0,
            transform: !showWordmark
              ? 'translateY(-48px) scale(0.96)'
              : showHexagon
              ? 'translateY(0px) scale(1)'
              : 'translateY(-64px) scale(1.1)',
            transition: 'opacity 0.4s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          <div className="hk-splash-wordmark">HisabKitab</div>
          {displayName && (
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 500,
                color: '#93C5FD',
                opacity: showHexagon ? 1 : 0,
                transform: showHexagon ? 'translateY(0)' : 'translateY(6px)',
                transition: 'opacity 0.38s ease 0.22s, transform 0.42s ease 0.22s'
              }}
            >
              Welcome back, {displayName}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setStep(3);
          setTimeout(() => {
            setStep(4);
            if (onFinish) onFinish();
          }, 220);
        }}
        className="hk-splash-skip"
      >
        Skip
      </button>
    </div>
  );
};
