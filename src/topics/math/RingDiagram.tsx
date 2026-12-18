import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {type Cue, cueFrame} from '../../core/timing';
import {theme} from '../../core/theme';
import type {RingVisual} from '../../core/types';

const W = 680;
const H = 680;
const CX = W / 2;
const CY = 360;
const R = 270;
const r = 135;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 圆的 SVG 路径（两段圆弧），用于 evenodd 填充圆环 */
const circlePath = (radius: number) =>
  `M ${CX - radius} ${CY} a ${radius} ${radius} 0 1 0 ${radius * 2} 0 a ${radius} ${radius} 0 1 0 ${-radius * 2} 0`;

/** 支持用 \n 换行的 SVG 文字，第一行的基线在 y */
const MultiText: React.FC<{
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fill: string;
  opacity?: number;
  anchor?: 'start' | 'middle' | 'end';
}> = ({x, y, text, fontSize, fill, opacity = 1, anchor = 'middle'}) => (
  <text
    x={x}
    y={y}
    fontSize={fontSize}
    fill={fill}
    opacity={opacity}
    textAnchor={anchor}
    fontFamily={theme.font}
    fontWeight={700}
  >
    {text.split('\n').map((line, i) => (
      <tspan key={i} x={x} dy={i === 0 ? 0 : fontSize * 1.2}>
        {line}
      </tspan>
    ))}
  </text>
);

/** 同心圆环示意图：画圆、着色、半径、环宽高亮。标注文字可用 \n 换行 */
export const RingDiagram: React.FC<{visual: RingVisual; cues: Cue[]}> = ({visual, cues}) => {
  const frame = useCurrentFrame();
  const draw = visual.animateDraw;

  const outerP = draw ? interpolate(frame, [10, 45], [0, 1], clamp) : 1;
  const innerP = draw ? interpolate(frame, [40, 70], [0, 1], clamp) : 1;
  const fillP = draw ? interpolate(frame, [70, 90], [0, 1], clamp) : 1;
  const fadeAt = (start: number) => interpolate(frame, [start, start + 12], [0, 1], clamp);
  const growAt = (start: number) => interpolate(frame, [start, start + 18], [0, 1], clamp);

  const outerLabelP = fadeAt(draw ? 45 : 0);
  const innerLabelP = fadeAt(draw ? 75 : 0);

  const rStart = cueFrame(cues, visual.rAt, 15);
  const RStart = cueFrame(cues, visual.RAt, 25);
  const widthStart = cueFrame(cues, visual.widthAt, 35);

  const rP = growAt(rStart);
  const RP = growAt(RStart);
  const widthP = fadeAt(widthStart);
  // 环宽出现后轻微闪烁，吸引注意
  const pulse = 0.75 + 0.25 * Math.sin((frame - widthStart) / 5);

  // 外圆半径朝左上方 45°
  const Rdx = -R * Math.SQRT1_2;
  const Rdy = -R * Math.SQRT1_2;

  const outerC = 2 * Math.PI * R;
  const innerC = 2 * Math.PI * r;
  const label = {fontFamily: theme.font, fontWeight: 700, textAnchor: 'middle' as const};

  return (
    // 内容区高度约 620px，按比例缩小显示
    <svg width={600} height={600} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
      {/* 圆环着色 */}
      <path
        d={`${circlePath(R)} ${circlePath(r)}`}
        fillRule="evenodd"
        fill={theme.accent}
        opacity={0.22 * fillP}
      />
      {/* 外圆、内圆描边（画圆动画用 dashoffset） */}
      <circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        stroke={theme.accent}
        strokeWidth={6}
        strokeDasharray={outerC}
        strokeDashoffset={outerC * (1 - outerP)}
        transform={`rotate(-90 ${CX} ${CY})`}
      />
      <circle
        cx={CX}
        cy={CY}
        r={r}
        fill="none"
        stroke={theme.accent2}
        strokeWidth={6}
        strokeDasharray={innerC}
        strokeDashoffset={innerC * (1 - innerP)}
        transform={`rotate(-90 ${CX} ${CY})`}
      />
      <circle cx={CX} cy={CY} r={7} fill={theme.text} opacity={innerP} />

      {visual.outerText ? (
        <text x={CX} y={CY - R - 28} fontSize={32} fill={theme.accent} opacity={outerLabelP} {...label}>
          {visual.outerText}
        </text>
      ) : null}
      {visual.innerText ? (
        <MultiText
          x={CX}
          y={CY + 55}
          text={visual.innerText}
          fontSize={26}
          fill={theme.accent2}
          opacity={innerLabelP}
        />
      ) : null}

      {/* 内圆半径：向右 */}
      {visual.rText ? (
        <g opacity={rP > 0 ? 1 : 0}>
          <line
            x1={CX}
            y1={CY}
            x2={CX + r * rP}
            y2={CY}
            stroke={theme.accent2}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <text x={CX + r / 2 - 6} y={CY - 18} fontSize={23} fill={theme.accent2} opacity={rP} {...label}>
            {visual.rText}
          </text>
        </g>
      ) : null}

      {/* 外圆半径：向左上 */}
      {visual.RText ? (
        <g opacity={RP > 0 ? 1 : 0}>
          <line
            x1={CX}
            y1={CY}
            x2={CX + Rdx * RP}
            y2={CY + Rdy * RP}
            stroke={theme.accent}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* 标注放在半径末端、圆外左上方，避免压线 */}
          <MultiText
            x={CX + Rdx - 14}
            y={CY + Rdy - 16}
            text={visual.RText}
            fontSize={28}
            fill={theme.accent}
            opacity={RP}
            anchor="end"
          />
        </g>
      ) : null}

      {/* 环宽：内圆到外圆之间那一段 */}
      {visual.widthText ? (
        <g opacity={widthP}>
          <line
            x1={CX + r}
            y1={CY}
            x2={CX + R}
            y2={CY}
            stroke={theme.highlight}
            strokeWidth={12}
            strokeLinecap="round"
            opacity={pulse}
          />
          {[CX + r, CX + R].map((x) => (
            <line key={x} x1={x} y1={CY - 18} x2={x} y2={CY + 18} stroke={theme.highlight} strokeWidth={4} />
          ))}
          <MultiText
            // 圆环下方向内收，标注略向左移，避免碰到外圆
            x={CX + (r + R) / 2 - 14}
            y={CY + 50}
            text={visual.widthText}
            fontSize={28}
            fill={theme.highlight}
          />
        </g>
      ) : null}
    </svg>
  );
};
