import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bear, Owl, Rabbit} from './Characters';
import {SceneFade} from '../../core/components/SceneFade';
import {theme} from '../../core/theme';
import type {TutorialData} from '../../core/types';

const c = theme.cartoon;

/** 动画片风格的标题页：木牌从天而降，小兔和小熊跳出来打招呼 */
export const CartoonTitleScene: React.FC<{tutorial: TutorialData; durationInFrames: number}> = ({
  tutorial,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const drop = spring({frame, fps, config: {damping: 11, mass: 0.9}});
  const popR = spring({frame: frame - 14, fps, config: {damping: 9}});
  const popB = spring({frame: frame - 20, fps, config: {damping: 9}});
  const owlIn = spring({frame: frame - 30, fps, config: {damping: 12}});
  const lines = tutorial.title.split('\n');

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill>
        <svg width="100%" height="100%" viewBox="0 0 1080 1920">
          <g transform={`translate(0 ${(1 - drop) * -900})`}>
            {/* 木牌和柱子 */}
            <rect x={250} y={900} width={36} height={420} rx={8} fill={c.woodDark} stroke={c.ink} strokeWidth={4} />
            <rect x={794} y={900} width={36} height={420} rx={8} fill={c.woodDark} stroke={c.ink} strokeWidth={4} />
            <rect x={110} y={590} width={860} height={440} rx={36} fill={c.wood} stroke={c.ink} strokeWidth={6} />
            <rect x={136} y={616} width={808} height={388} rx={24} fill={c.woodLight} />
            {[150, 930].map((x) => [630, 990].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={c.woodDark} />))}
            <text x={540} y={700} textAnchor="middle" fontSize={40} fontWeight={800} fill={c.woodDark} fontFamily={theme.font} letterSpacing={4}>
              {tutorial.tag ?? '教程'}
            </text>
            {lines.map((line, i) => (
              <text
                key={i}
                x={540}
                y={820 + i * 116}
                textAnchor="middle"
                fontSize={94}
                fontWeight={900}
                fill="#fffaf0"
                stroke={c.woodDark}
                strokeWidth={14}
                paintOrder="stroke"
                strokeLinejoin="round"
                fontFamily={theme.font}
              >
                {line}
              </text>
            ))}
          </g>
          <g opacity={owlIn} transform={`translate(0 ${(1 - owlIn) * -60})`}>
            <Owl x={880} y={600 - (1 - drop) * 900} frame={frame} scale={0.85} talking={frame > 40 && frame < 80} />
          </g>
          <g transform={`translate(0 ${(1 - popR) * 500})`}>
            <Rabbit x={250} y={1500} frame={frame} scale={1.5} mood="happy" jump={Math.abs(Math.sin(frame * 0.18)) * 30} bib="1" />
          </g>
          <g transform={`translate(0 ${(1 - popB) * 500})`}>
            <Bear x={830} y={1500} frame={frame} scale={1.5} flip mood="happy" jump={Math.abs(Math.sin(frame * 0.18 + 1.2)) * 30} bib="2" />
          </g>
        </svg>
      </AbsoluteFill>
    </SceneFade>
  );
};
