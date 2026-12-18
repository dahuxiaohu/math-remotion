import type {TutorialData} from '../../core/types';

/**
 * 3D 动画片版：200 米跑道，跑道宽 1.25 米，外道运动员应在内道前面多少米？
 * 200 米只跑一个半圆弯道：π×(r+1.25) − π×r = π×1.25 = 3.925（米）。
 * 常见错误：用 2πr（一整圈）算成 7.85 米。
 * 角色：小猪（内道）、小河马（外道）、长颈鹿裁判（戴墨镜）。配音：百炼系统音色 anhuan（龙安欢）。
 */
export const raceTrack3d: TutorialData = {
  id: 'race-track-3d',
  title: '小猪和小河马的\n200 米赛跑',
  tag: '数学小课堂 · 圆形跑道问题',
  orientation: 'portrait',
  style: '3d',
  ttsInstruction: '请用普通话，像体育比赛现场解说员一样，激情澎湃、富有爆发力，节奏紧凑，关键处提高音量；讲算式时放慢、咬字清楚。',
  steps: [
    {
      title: '同一起跑线？',
      narration: '森林运动会开始啦，小猪跑内道，小河马跑外道！两人站在同一条线上，砰的一声冲了出去！到了终点，小河马却落后一大截，这公平吗？',
      visual: {type: 'race3d', scene: 'unfair'},
    },
    {
      title: '秘密藏在弯道里',
      narration: '我们把跑道拆开，一段一段地看。直道上，两条跑道一样长，谁也不吃亏。可到了弯道，外道的圈更大，路就更长了！',
      visual: {type: 'race3d', scene: 'curve'},
    },
    {
      title: '200 米只有一个弯',
      narration: '跟着这条发光的线，看看200米怎么跑。从起点出发，只绕了半个圆，就冲进了直道。另外那半圈，根本不用跑！',
      visual: {type: 'race3d', scene: 'route'},
    },
    {
      title: '把弯道拉直比一比',
      narration:
        '把两段弯道拉直，并排放在一起比一比。外道弯道是π乘括号r加1.25，内道是π乘r。两个一减，r就消掉了，只剩π乘1.25。3.14乘1.25，等于3.925米！',
      visual: {type: 'race3d', scene: 'ropes'},
    },
    {
      title: '错在哪里？',
      narration: '再来看看作业本，问题出在哪儿呢？这里写的是2πr，那可是一整圈的长度。多算了一倍，所以7.85米不对，正确答案是3.925米！',
      visual: {type: 'race3d', scene: 'mistake'},
    },
    {
      title: '公平的比赛',
      narration: '这次，小河马往前站3.925米。预备，跑！两人在弯道上你追我赶。哇，同时冲过终点，这才是公平的比赛！',
      visual: {type: 'race3d', scene: 'fair'},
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
