import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

const FIRST_DELAY = 20;
const STAGGER = 18;

/** 逐条弹入的要点列表 */
export const BulletList: React.FC<{items: string[]; large?: boolean}> = ({items, large}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fontSize = large ? 52 : 40;

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: large ? 40 : 30}}>
      {items.map((item, i) => {
        const progress = spring({
          frame: frame - FIRST_DELAY - i * STAGGER,
          fps,
          config: {damping: 200},
        });
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              opacity: progress,
              transform: `translateX(${(1 - progress) * -40}px)`,
            }}
          >
            <div
              style={{
                width: fontSize * 0.9,
                height: fontSize * 0.9,
                borderRadius: fontSize,
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
                color: theme.bg,
                fontSize: fontSize * 0.5,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {i + 1}
            </div>
            <div style={{color: theme.text, fontSize, fontWeight: 600, lineHeight: 1.3}}>{item}</div>
          </div>
        );
      })}
    </div>
  );
};
