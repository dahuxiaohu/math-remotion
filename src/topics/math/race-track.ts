import type {TutorialData} from '../../core/types';

/**
 * 错题动画：200 米跑道，跑道宽 1.25 米，外道运动员应在内道前面多少米？
 * 200 米只跑一个半圆弯道：π×(r+1.25) − π×r = π×1.25 = 3.925（米）。
 * 常见错误：用 2πr（一整圈）算成 7.85 米。
 */
export const raceTrack: TutorialData = {
  id: 'race-track',
  title: '小兔和小熊的\n200 米赛跑',
  tag: '数学小课堂 · 圆形跑道问题',
  orientation: 'portrait',
  style: 'cartoon',
  ttsInstruction: '请用普通话，像小朋友讲动画片故事一样，语气活泼、生动、有感情，语速适中稍慢。',
  ttsPitchSemitones: -2,
  // 背景音示例：把自己的音频放在 public/bgm/ 后取消注释
  // bgm: {file: 'bgm/你的音乐.m4a', volume: 0.26},
  steps: [
    {
      title: '同一起跑线？',
      narration: '森林运动会开始啦，小兔和小熊要比200米赛跑。它俩站在同一条起跑线上，预备，跑！哎呀，跑外道的小熊又输了，这公平吗？',
      visual: {type: 'race', scene: 'unfair'},
    },
    {
      title: '秘密藏在弯道里',
      narration: '猫头鹰老师说，我们把跑道拆开看看。两条直道一样长，谁也不吃亏。可是到了弯道，外道的圈更大，路就更长！',
      visual: {type: 'race', scene: 'curve'},
    },
    {
      title: '200 米只有一个弯',
      narration: '200米赛跑，只跑一个弯道，再跑一段直道。这个弯道，刚好是半个圆。另外半圈，我们根本不用跑！',
      visual: {type: 'race', scene: 'route'},
    },
    {
      title: '把弯道拉直比一比',
      narration:
        '我们把两条半圆弯道，像绳子一样拉直。半圆的长度是π乘半径，外道的半径多了1.25米。两个一减，r就消掉了，只剩下π乘1.25。3.14乘1.25，等于3.925米！',
      visual: {type: 'race', scene: 'ropes'},
    },
    {
      title: '错在哪里？',
      narration: '再看看作业本上的算法，用的是2πr。可是2πr是一整圈的长度，我们只跑了半圈。所以7.85米多算了一倍，正确答案是3.925米！',
      visual: {type: 'race', scene: 'mistake'},
    },
    {
      title: '公平的比赛',
      narration: '小熊往前站3.925米，猫头鹰老师吹响了口哨。两个好朋友一起冲向终点。同时到达！这才是公平的比赛！',
      visual: {type: 'race', scene: 'fair'},
    },
  ],
  outroTitle: '本期学习总结',
  outroPoints: [
    '200 米只跑一个半圆弯道',
    '半圆的长度 ＝ π × 半径',
    '相差 π × 1.25 ＝ 3.925 米',
    '2πr 是一整圈，别多算一倍',
  ],
  outroText: '小口诀：直道一样长，只比弯道差！',
};
