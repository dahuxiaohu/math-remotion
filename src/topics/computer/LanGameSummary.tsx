import React from 'react';
import {SummaryCard, type SummaryPoint} from '../../core/summary/SummaryCard';

/** 局域网联机游戏那一期的 5 秒总结 */
const points: SummaryPoint[] = [
  {title: '一句话让 AI 改成联机版', note: '服务器电脑负责开房间'},
  {title: '双击 start_server', note: '看到“服务器已启动”就成功了'},
  {title: '服务器：localhost:3000', note: '也可以输入局域网 IP 地址'},
  {title: '客户端：IP 地址:端口号', note: '示例：192.168.1.100:3000'},
];

export const LanGameSummary: React.FC = () => <SummaryCard points={points} />;
