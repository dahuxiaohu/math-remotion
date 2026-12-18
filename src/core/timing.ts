import {splitSentences} from './sentences';
import type {AudioManifest, AudioSentence, TutorialData, TutorialStep} from './types';

export const FPS = 30;
export const TITLE_SECONDS = 4;
export const OUTRO_SECONDS = 6;

/** 字幕阅读速度（字/秒），没有配音时用来估算时长 */
const READING_CHARS_PER_SECOND = 4.5;
/** 代码打字速度（字符/秒） */
export const CODE_CHARS_PER_SECOND = 28;
/** 代码开始打字前的等待帧数 */
export const CODE_START_FRAME = 20;

const MIN_STEP_SECONDS = 5;

/** 有配音时：场景开始到第一句话的间隔、句间停顿、最后一句后的留白（秒） */
const AUDIO_LEAD_IN_SECONDS = 0.6;
const SENTENCE_GAP_SECONDS = 0.35;
const AUDIO_TAIL_SECONDS = 1.0;

/** 一句字幕的显示区间；有配音时附带音频文件 */
export type Cue = {
  text: string;
  startFrame: number;
  endFrame: number;
  audioFile?: string;
};

export type StepTimeline = {
  durationInFrames: number;
  cues: Cue[];
};

/** 画面本身需要的时长（代码打字、要点出现） */
const visualSeconds = (step: TutorialStep) => {
  const typing = step.code ? step.code.content.length / CODE_CHARS_PER_SECOND + 3 : 0;
  const bullets = (step.bullets?.length ?? 0) * 0.8 + 2;
  const formula = (step.formula?.length ?? 0) * 1.5 + 2;
  const drawing = step.visual?.type === 'ring' && step.visual.animateDraw ? 4 : 0;
  return Math.max(MIN_STEP_SECONDS, typing, bullets, formula, drawing);
};

/** 第 at 句旁白开始的帧；at 为空或越界时用 fallback */
export const cueFrame = (cues: Cue[], at: number | undefined, fallback: number) =>
  at === undefined ? fallback : (cues[at]?.startFrame ?? fallback);

export const estimateStepSeconds = (step: TutorialStep): number => {
  const reading = step.narration.length / READING_CHARS_PER_SECOND + 1.5;
  return Math.ceil(Math.max(reading, visualSeconds(step)));
};

/**
 * 取出某一步的配音。旁白改过但还没重新生成配音时返回 null，
 * 这一步会退回到按字数估算时长、没有声音。
 */
export const getStepAudio = (
  step: TutorialStep,
  stepIndex: number,
  audio: AudioManifest | null | undefined,
): AudioSentence[] | null => {
  const sentences = audio?.steps[stepIndex]?.sentences;
  if (!sentences) return null;
  const expected = splitSentences(step.narration);
  const matches =
    sentences.length === expected.length && sentences.every((s, i) => s.text === expected[i]);
  return matches ? sentences : null;
};

export const getStepTimeline = (
  step: TutorialStep,
  stepAudio: AudioSentence[] | null,
  fps: number,
): StepTimeline => {
  if (stepAudio && stepAudio.length > 0) {
    let t = AUDIO_LEAD_IN_SECONDS;
    const cues: Cue[] = stepAudio.map((s) => {
      const startFrame = Math.round(t * fps);
      t += s.durationInSeconds;
      const cue = {text: s.text, startFrame, endFrame: Math.round(t * fps), audioFile: s.file};
      t += SENTENCE_GAP_SECONDS;
      return cue;
    });
    const audioSeconds = t - SENTENCE_GAP_SECONDS + AUDIO_TAIL_SECONDS;
    const seconds = step.durationInSeconds ?? Math.max(audioSeconds, visualSeconds(step));
    return {durationInFrames: Math.ceil(seconds * fps), cues};
  }

  // 没有配音：按每句字数比例分配显示时间
  const durationInFrames = Math.round((step.durationInSeconds ?? estimateStepSeconds(step)) * fps);
  const sentences = splitSentences(step.narration);
  const totalChars = sentences.reduce((n, s) => n + s.length, 0) || 1;
  const usable = Math.max(1, durationInFrames - 20);
  let start = 10;
  const cues: Cue[] = sentences.map((text) => {
    const len = (text.length / totalChars) * usable;
    const cue = {text, startFrame: Math.round(start), endFrame: Math.round(start + len)};
    start += len;
    return cue;
  });
  return {durationInFrames, cues};
};

export const getTimelines = (
  tutorial: TutorialData,
  audio: AudioManifest | null | undefined,
  fps: number,
): StepTimeline[] =>
  tutorial.steps.map((step, i) => getStepTimeline(step, getStepAudio(step, i, audio), fps));

export const getTotalDurationInFrames = (
  tutorial: TutorialData,
  fps: number,
  audio?: AudioManifest | null,
) =>
  Math.round(TITLE_SECONDS * fps) +
  getTimelines(tutorial, audio, fps).reduce((sum, t) => sum + t.durationInFrames, 0) +
  Math.round(OUTRO_SECONDS * fps);
