/**
 * 可公开的百炼系统音色。生成配音时用 --voice <名字> 指定。
 * 音色列表见：https://help.aliyun.com/zh/model-studio/qwen-audio-tts-voice-list
 *
 * 账号没有开通某个模型时，接口会返回 403，需要先在百炼控制台开通。
 * 自己复刻的私人音色请登记在 voices.local.ts；该文件已被 Git 忽略，不会上传。
 */
export type VoiceConfig =
  | {file: string}
  | {system: string; model: string; desc: string};

export const voices: Record<string, VoiceConfig> = {
  anhuan: {system: 'longanhuan_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安欢：热闹、爱笑'},
  fengyue: {system: 'longanfengyue_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安风悦：自然、亲切'},
  lingxin: {system: 'longanlingxin_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安灵心：温柔'},
};
