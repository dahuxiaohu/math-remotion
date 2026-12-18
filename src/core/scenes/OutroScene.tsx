import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneFade} from '../components/SceneFade';
import {theme} from '../theme';
import type {TutorialData} from '../types';

/** 结尾页：列出要点（默认是各步骤标题），再显示课后提示 */
export const OutroScene: React.FC<{tutorial: TutorialData; durationInFrames: number}> = ({
  tutorial,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const portrait = height > width;
  const points = tutorial.outroPoints ?? tutorial.steps.map((s) => s.title);
  const stagger = 8;
  const outroStart = 20 + points.length * stagger + 15;

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill
        style={{
          padding: portrait ? '0 80px 300px' : '100px 160px',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            color: theme.text,
            fontSize: portrait ? 92 : 72,
            fontWeight: 800,
            textAlign: portrait ? 'center' : 'left',
          }}
        >
          {tutorial.outroTitle ?? '回顾'}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: portrait ? 30 : 22, marginTop: portrait ? 70 : 50}}>
          {points.map((point, i) => {
            const p = spring({frame: frame - 20 - i * stagger, fps, config: {damping: 200}});
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  fontSize: portrait ? 48 : 42,
                  fontWeight: portrait ? 700 : 400,
                  color: theme.text,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                  ...(portrait
                    ? {
                        padding: '26px 32px',
                        borderRadius: 20,
                        backgroundColor: 'rgba(30, 41, 59, 0.8)',
                        border: `2px solid ${theme.panelBorder}`,
                      }
                    : {}),
                }}
              >
                <span style={{color: theme.accent, fontWeight: 800}}>✓</span>
                <span>{point}</span>
              </div>
            );
          })}
        </div>
        {tutorial.outroText ? (
          <div
            style={{
              marginTop: portrait ? 50 : 70,
              padding: '28px 36px',
              borderRadius: 16,
              borderLeft: `8px solid ${theme.accent2}`,
              backgroundColor: 'rgba(167, 139, 250, 0.12)',
              color: theme.text,
              fontSize: portrait ? 44 : 40,
              lineHeight: 1.5,
              opacity: interpolate(frame, [outroStart, outroStart + 15], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            {tutorial.outroText}
          </div>
        ) : null}
      </AbsoluteFill>
    </SceneFade>
  );
};
