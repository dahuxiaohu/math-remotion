import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cue} from '../timing';
import {theme} from '../theme';

/** 底部字幕：显示当前时间对应的那一句 */
export const Subtitle: React.FC<{cues: Cue[]}> = ({cues}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  // 竖屏：字幕放高一些，避开短视频平台底部的文字和按钮
  const portrait = height > width;
  const current = [...cues].reverse().find((c) => c.startFrame <= frame);
  if (!current) return null;

  // 竖屏一行只放得下约 19 个汉字：稍长的句子略缩小字号，避免最后一两个字掉到第二行
  let fontSize = portrait ? 46 : 40;
  if (portrait) {
    const units = [...current.text].reduce((n, ch) => n + (/[\x00-\xff]/.test(ch) ? 0.55 : 1), 0);
    const fit = Math.floor((width - 100 - 72 - 30) / units);
    fontSize = Math.max(40, Math.min(46, fit));
  }

  const opacity = interpolate(frame - current.startFrame, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: portrait ? 300 : 56,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          maxWidth: portrait ? width - 100 : 1600,
          padding: '16px 36px',
          borderRadius: 14,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: theme.text,
          fontSize,
          lineHeight: 1.4,
          textAlign: 'center',
          opacity,
        }}
      >
        {current.text}
      </div>
    </div>
  );
};
