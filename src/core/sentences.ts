/**
 * 按句末标点把旁白切成句子。
 * 字幕显示和配音生成都使用这个函数，两边的切分结果必须一致。
 */
export const splitSentences = (text: string): string[] =>
  text
    .split(/(?<=[。！？；!?;])/)
    .map((s) => s.trim())
    .filter(Boolean);
