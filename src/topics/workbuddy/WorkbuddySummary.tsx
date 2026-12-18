import React from 'react';
import {SummaryCard, type SummaryPoint} from '../../core/summary/SummaryCard';

/** WorkBuddy 做小游戏那一期的 5 秒总结 */
const points: SummaryPoint[] = [
  {title: '下载 WorkBuddy', note: '现在完全免费'},
  {title: '一句话说出你想做的事', note: '不会写提示词，就让 AI 追问你'},
  {title: '回答 AI 的问题', note: '不会的就略过，它会帮你选'},
  {title: '预览试玩，不满意继续改', note: '一直改到满意为止'},
];

export const WorkbuddySummary: React.FC = () => <SummaryCard points={points} />;
