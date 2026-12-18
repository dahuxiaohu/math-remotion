import type {TutorialData} from '../../core/types';

/** 六年级数学：已知内外圆周长，求圆环的宽 */
export const mathRingWidth: TutorialData = {
  id: 'math-ring-width',
  tag: '六年级数学 · 圆',
  title: '圆环的宽',
  subtitle: '已知内外圆周长，求环宽',
  author: '例题：内圆周长 31.4 厘米，外圆周长 62.8 厘米',
  ttsInstruction: '请用普通话，语速稍慢，语气亲切耐心，像小学数学老师给学生讲题一样。',
  steps: [
    {
      title: '读题：认识圆环',
      narration:
        '我们来看这道题。有一个圆环，内圆周长是31.4厘米，外圆周长是62.8厘米。题目问的是，圆环的宽是多少厘米？',
      bullets: ['内圆周长：31.4 厘米', '外圆周长：62.8 厘米', '求：圆环的宽'],
      visual: {
        type: 'ring',
        animateDraw: true,
        outerText: '外圆周长 62.8 厘米',
        innerText: '内圆周长\n31.4 厘米',
      },
    },
    {
      title: '环宽是什么',
      narration:
        '圆环的宽，就是外圆和内圆之间的距离。它等于外圆半径减去内圆半径。用字母表示，就是大R减小r。',
      formula: [
        {text: '环宽 = 外圆半径 − 内圆半径', at: 1},
        {text: '环宽 = R − r', at: 2},
      ],
      visual: {type: 'ring', widthText: '环宽', widthAt: 0, rText: 'r', rAt: 1, RText: 'R', RAt: 1},
    },
    {
      title: '由周长求半径',
      narration:
        '题目只告诉了周长，所以要先求半径。圆的周长等于2乘π乘半径。反过来，半径等于周长除以2π，也就是除以6.28。',
      formula: [
        {text: 'C = 2πr', note: '周长公式', at: 1},
        {text: 'r = C ÷ 2π', note: '反过来求半径', at: 2},
        {text: '2π = 2 × 3.14 = 6.28', note: 'π 取 3.14', at: 2},
      ],
      visual: {type: 'ring', rText: 'r = ?', rAt: 0, RText: 'R = ?', RAt: 0},
    },
    {
      title: '分别求两个半径',
      narration: '先求内圆半径，31.4除以6.28等于5厘米。再求外圆半径，62.8除以6.28等于10厘米。',
      formula: [
        {text: 'r = 31.4 ÷ 6.28 = 5（厘米）', at: 0},
        {text: 'R = 62.8 ÷ 6.28 = 10（厘米）', at: 1},
      ],
      visual: {type: 'ring', rText: 'r = 5 厘米', rAt: 0, RText: 'R = 10 厘米', RAt: 1},
    },
    {
      title: '求出环宽',
      narration: '知道了两个半径，环宽就好求了。10减5等于5厘米。所以，圆环的宽是5厘米。',
      formula: [
        {text: '10 − 5 = 5（厘米）', at: 1},
        {text: '答：圆环的宽是 5 厘米。', at: 2},
      ],
      visual: {
        type: 'ring',
        rText: 'r = 5',
        RText: 'R = 10',
        widthText: '环宽\n5 厘米',
        widthAt: 1,
      },
    },
    {
      title: '巧算和易错点',
      narration:
        '还有一种巧算方法。用周长差除以6.28，直接得到半径差5厘米。要注意，两个周长直接相减，得到的不是环宽。如果只除以π，得到的是直径差，还要再除以2。',
      formula: [
        {text: '(62.8 − 31.4) ÷ 6.28 = 5（厘米）', note: '巧算：周长差 ÷ 2π', mark: 'right', at: 1},
        {text: '62.8 − 31.4 = 31.4（厘米）', note: '这是周长差，不是环宽', mark: 'wrong', at: 2},
        {text: '(62.8 − 31.4) ÷ 3.14 = 10（厘米）', note: '这是直径差，还要 ÷ 2', mark: 'wrong', at: 3},
      ],
    },
  ],
  outroText: '练一练：内圆周长 18.84 厘米，外圆周长 31.4 厘米，圆环的宽是多少厘米？',
};
