import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {type Cue, cueFrame} from '../timing';
import {theme} from '../theme';
import type {FormulaLine} from '../types';

const FIRST_DELAY = 20;
const STAGGER = 30;

/** 分步算式：逐行出现，最新出现的一行高亮 */
export const Formula: React.FC<{lines: FormulaLine[]; cues: Cue[]; large?: boolean}> = ({
  lines,
  cues,
  large,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fontSize = large ? 60 : 48;

  const starts = lines.map((l, i) => cueFrame(cues, l.at, FIRST_DELAY + i * STAGGER));
  const latest = starts.reduce((acc, s, i) => (s <= frame ? i : acc), -1);

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: large ? 34 : 24}}>
      {lines.map((line, i) => {
        const p = spring({frame: frame - starts[i], fps, config: {damping: 200}});
        const markColor =
          line.mark === 'right' ? theme.success : line.mark === 'wrong' ? theme.danger : null;
        const isLatest = i === latest;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '14px 26px',
              borderRadius: 14,
              borderLeft: `8px solid ${markColor ?? (isLatest ? theme.highlight : 'transparent')}`,
              backgroundColor: isLatest ? 'rgba(251, 191, 36, 0.12)' : 'rgba(255,255,255,0.04)',
              opacity: p,
              transform: `translateY(${(1 - p) * 24}px)`,
            }}
          >
            {markColor ? (
              <span style={{color: markColor, fontSize, fontWeight: 900, width: fontSize * 0.9}}>
                {line.mark === 'right' ? '✓' : '✗'}
              </span>
            ) : null}
            <span
              style={{
                color: line.mark === 'wrong' ? theme.muted : theme.text,
                fontSize,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {line.text}
            </span>
            {line.note ? (
              <span style={{color: markColor ?? theme.muted, fontSize: fontSize * 0.55, fontWeight: 600}}>
                {line.note}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
