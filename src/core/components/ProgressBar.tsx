import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

/** 顶部分段进度条：已完成的步骤填满，当前步骤随时间填充 */
export const ProgressBar: React.FC<{index: number; total: number; durationInFrames: number}> = ({
  index,
  total,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const current = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', gap: 8, padding: '0 8px'}}>
      {Array.from({length: total}).map((_, i) => {
        const fill = i < index ? 100 : i === index ? current : 0;
        return (
          <div key={i} style={{flex: 1, height: 10, backgroundColor: theme.panelBorder, borderRadius: 5}}>
            <div
              style={{
                width: `${fill}%`,
                height: '100%',
                borderRadius: 5,
                background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
