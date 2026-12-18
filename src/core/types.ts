export type CodeSnippet = {
  /** prism 语言名，例如 python、tsx、javascript、json、yaml、go、rust */
  language: string;
  content: string;
  /** 打字完成后高亮的行号（从 1 开始） */
  highlightLines?: number[];
  /** 代码窗口标题栏显示的文件名 */
  fileName?: string;
};

/**
 * 下面的 `at` 字段都表示"在第几句旁白开始时出现"（从 0 开始），
 * 有配音时和声音同步；不填则按默认节奏出现。
 */

/** 同心圆环示意图（几何题用） */
export type RingVisual = {
  type: 'ring';
  /** 是否播放画圆动画，一般只在第一次出现圆环时打开 */
  animateDraw?: boolean;
  /** 外圆、内圆旁边的标注，例如"外圆周长 62.8 cm" */
  outerText?: string;
  innerText?: string;
  /** 填了就画内圆半径，并显示这段文字 */
  rText?: string;
  rAt?: number;
  /** 填了就画外圆半径，并显示这段文字 */
  RText?: string;
  RAt?: number;
  /** 填了就高亮环宽，并显示这段文字 */
  widthText?: string;
  widthAt?: number;
};

/**
 * 局域网示意图：左边一台电脑，右边另一台电脑（名字由 leftName/rightName 指定）。
 * 每个开关填了就显示对应元素，*At 指定在第几句旁白出现。
 */
export type LanVisual = {
  type: 'lan';
  /** 左右两台电脑的名字 */
  leftName: string;
  rightName: string;
  /** 两台电脑屏幕上显示什么 */
  leftScreen: LanScreen;
  rightScreen: LanScreen;
  /** 屏幕在第几句旁白切换到 *ScreenAfter */
  leftScreenAfter?: LanScreen;
  leftScreenAt?: number;
  rightScreenAfter?: LanScreen;
  rightScreenAt?: number;
  /** 画出 Wi-Fi 路由器和连线 */
  router?: boolean;
  routerAt?: number;
  /** 画出"局域网"圈 */
  lanCircle?: boolean;
  lanCircleAt?: number;
  /** 电脑下方的门牌（IP 地址） */
  leftIp?: string;
  rightIp?: string;
  ipAt?: number;
  /** 电脑上方的身份牌（服务器 / 客户端） */
  leftRole?: string;
  rightRole?: string;
  roleAt?: number;
  /** 从右边电脑发消息到左边电脑的动画 */
  packetAt?: number;
  /** 撒彩花 */
  confettiAt?: number;
};

/** game：游戏画面；dark：黑屏问号；rooms：端口房间；join：联机房间 */
export type LanScreen = 'game' | 'dark' | 'rooms' | 'join';

/**
 * 动画片：小兔（内道）和小熊（外道）的 200 米赛跑，整屏画面。
 * 每个 scene 的动画按旁白句子顺序触发（第 0、1、2… 句），写旁白时句数要对上：
 * - unfair：0 介绍 / 1 同时起跑 / 2 小熊输了
 * - curve：0 拆开看 / 1 直道一样长 / 2 弯道外道更长
 * - route：0 画出路线 / 1 半个圆 / 2 另外半圈不跑
 * - ropes：0 弯道拉直 / 1 列式 / 2 相减 / 3 得数
 * - mistake：0 作业本 / 1 圈出 2π / 2 改正答案
 * - fair：0 小熊往前站 / 1 同时起跑 / 2 同时到达
 */
export type RaceVisual = {
  type: 'race';
  scene: 'unfair' | 'curve' | 'route' | 'ropes' | 'mistake' | 'fair';
};

/** 3D 动画片版的赛跑场景（小猪内道、小河马外道、长颈鹿裁判），句子顺序同 RaceVisual */
export type Race3DVisual = {
  type: 'race3d';
  scene: RaceVisual['scene'];
};

export type StepVisual = RingVisual | LanVisual | RaceVisual | Race3DVisual;

/** 分步算式中的一行 */
export type FormulaLine = {
  text: string;
  /** 行尾的小字说明 */
  note?: string;
  /** 标记正确（✓）或错误（✗）的算法 */
  mark?: 'right' | 'wrong';
  at?: number;
};

export type TutorialStep = {
  title: string;
  /** 旁白文本，作为字幕显示，也用于估算本步骤时长 */
  narration: string;
  /** 要点列表，逐条出现 */
  bullets?: string[];
  /** 分步算式，逐行出现，显示在左侧（要点下方） */
  formula?: FormulaLine[];
  /** 代码块，带打字效果，显示在右侧 */
  code?: CodeSnippet;
  /** 示意图，显示在右侧 */
  visual?: StepVisual;
  /** 手动指定时长（秒），不填则自动估算 */
  durationInSeconds?: number;
};

export type TutorialData = {
  /** Composition id，只能用字母、数字和连字符 */
  id: string;
  title: string;
  subtitle?: string;
  author?: string;
  /** 标题页标题上方的小字，默认"教程" */
  tag?: string;
  /** 配音朗读风格，覆盖 .env 里的 TTS_INSTRUCTION */
  ttsInstruction?: string;
  steps: TutorialStep[];
  /** 结尾页标题，默认"回顾" */
  outroTitle?: string;
  /** 结尾页要点，不填则列出各步骤标题 */
  outroPoints?: string[];
  /** 结尾页的提示语，例如课后练习 */
  outroText?: string;
  /** cartoon：动画片风格，森林背景 + 卡通标题页；3d：3D 运动场（都只支持竖屏） */
  style?: 'default' | 'cartoon' | '3d';
  /** portrait：竖屏 1080×1920；默认横屏 1920×1080 */
  orientation?: 'landscape' | 'portrait';
  /** 背景音，相对 public/ 的路径，循环播放 */
  bgm?: {file: string; volume: number};
  /** 配音整体升降调（半音），负数变低沉；由 npm run tts 处理 */
  ttsPitchSemitones?: number;
};

/** 一句旁白对应的配音文件，由 `npm run tts` 生成 */
export type AudioSentence = {
  text: string;
  /** 相对 public/ 的路径，用 staticFile() 读取 */
  file: string;
  durationInSeconds: number;
};

/** 配音清单，位于 public/audio/<教程id>/manifest.json */
export type AudioManifest = {
  version: 1;
  tutorialId: string;
  model: string;
  voice: string;
  steps: {sentences: AudioSentence[]}[];
};

export type TutorialProps = {
  tutorial: TutorialData;
  /** 由 calculateMetadata 自动加载，没有配音时为 null */
  audio?: AudioManifest | null;
};
