import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneFade} from '../components/SceneFade';
import {theme} from '../theme';
import type {TutorialData} from '../types';

export const TitleScene: React.FC<{tutorial: TutorialData; durationInFrames: number}> = ({
  tutorial,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const portrait = height > width;

  const titleIn = spring({frame, fps, config: {damping: 14, mass: 0.8}});
  const lineWidth = interpolate(frame, [10, 40], [0, 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeIn = (start: number) =>
    interpolate(frame, [start, start + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
        <div style={{color: theme.accent, fontSize: 36, fontWeight: 700, letterSpacing: 8, opacity: fadeIn(0)}}>
          {tutorial.tag ?? '教程'}
        </div>
        <div
          style={{
            marginTop: 24,
            fontWeight: 800,
            color: theme.text,
            transform: `scale(${0.85 + titleIn * 0.15})`,
            opacity: titleIn,
            maxWidth: portrait ? width - 160 : 1600,
            fontSize: portrait ? 104 : 110,
            lineHeight: 1.25,
            // 标题里可以用 \n 手动换行
            whiteSpace: 'pre-line',
          }}
        >
          {tutorial.title}
        </div>
        <div
          style={{
            marginTop: 40,
            width: lineWidth,
            height: 8,
            borderRadius: 4,
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`,
          }}
        />
        {tutorial.subtitle ? (
          <div style={{marginTop: 40, fontSize: 48, color: theme.muted, opacity: fadeIn(20)}}>
            {tutorial.subtitle}
          </div>
        ) : null}
        {tutorial.author ? (
          <div style={{marginTop: 60, fontSize: 32, color: theme.muted, opacity: fadeIn(35)}}>
            {tutorial.author}
          </div>
        ) : null}
      </AbsoluteFill>
    </SceneFade>
  );
};
