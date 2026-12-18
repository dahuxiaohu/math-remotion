import React from 'react';
import {SummaryCard, type SummaryPoint} from '../../core/summary/SummaryCard';

/** 数学题讲解的 5 秒总结卡片示例（跑道问题），换题时改这里的四条 */
const points: SummaryPoint[] = [
  {title: '200 米只跑一个弯道', note: '弯道刚好是半个圆'},
  {title: '半圆长度 ＝ π × 半径', note: '外道半径多 1.25 米'},
  {title: '相差 π × 1.25 ＝ 3.925 米', note: '外道要往前站这么多'},
  {title: '2πr 是一整圈', note: '用它算会多算一倍'},
];

export const MathSummary: React.FC = () => <SummaryCard points={points} />;
