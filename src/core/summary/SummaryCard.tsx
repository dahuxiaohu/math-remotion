import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/**
 * 竖屏 5 秒"本期学习总结"卡片（单画面、无配音，用于接在其他视频末尾）。
 * 各期的内容写在 src/topics/<分类>/ 里，传入 points 即可。
 */
export const SUMMARY_DURATION = 150;
export const SUMMARY_WIDTH = 1080;
export const SUMMARY_HEIGHT = 1920;

export type SummaryPoint = {title: string; note: string};

const colors = [theme.accent, theme.accent2, theme.accent, theme.accent2];

export const SummaryCard: React.FC<{points: SummaryPoint[]}> = ({points}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 入场动画约 1.5 秒内完成，之后画面静止
  const titleIn = spring({frame, fps, config: {damping: 16}});

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 30% 15%, #1e3a5f 0%, #0f172a 60%)',
        backgroundColor: theme.bg,
        fontFamily: theme.font,
        color: theme.text,
        // 底部多留 300px，内容整体比居中上移 150px
        padding: '0 90px 300px',
        justifyContent: 'center',
      }}
    >
      <div style={{opacity: titleIn, transform: `translateY(${(1 - titleIn) * -40}px)`, textAlign: 'center'}}>
        <div style={{fontSize: 96, fontWeight: 800, letterSpacing: 4}}>本期学习总结</div>
        <div
          style={{
            width: 160,
            height: 10,
            borderRadius: 5,
            margin: '36px auto 0',
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`,
          }}
        />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 40, marginTop: 100}}>
        {points.map((p, i) => {
          const s = spring({frame: frame - 8 - i * 6, fps, config: {damping: 14}});
          return (
            <div
              key={p.title}
              style={{
                opacity: s,
                transform: `translateX(${(1 - s) * 60}px)`,
                background: 'rgba(30, 41, 59, 0.8)',
                border: `2px solid ${theme.panelBorder}`,
                borderLeft: `10px solid ${colors[i]}`,
                borderRadius: 26,
                padding: '38px 40px',
                display: 'flex',
                alignItems: 'center',
                gap: 34,
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 42,
                  background: colors[i],
                  color: theme.bg,
                  fontSize: 48,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap'}}>{p.title}</div>
                <div style={{fontSize: 36, color: theme.muted, marginTop: 12, whiteSpace: 'nowrap'}}>{p.note}</div>
              </div>
            </div>
          );
        })}
      </div>

    </AbsoluteFill>
  );
};
