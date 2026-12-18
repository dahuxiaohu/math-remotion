/**
 * 可用的音色。生成配音时用 --voice <名字> 指定。
 * 名字只能用小写字母和数字（不超过 10 个字符）。
 *
 * 复刻音色（file）：原始录音放在 assets/voices/ 目录（wav/mp3，10~20 秒清晰人声为宜）。
 * 首次使用时，脚本把录音上传到百炼临时存储并复刻，音色 ID 按录音内容缓存在 .tts/voice.json。
 * 换了录音文件内容会自动重新复刻。名字会作为百炼音色 ID 的前缀。
 * 只复刻本人或已获得本人同意的声音。
 *
 * 百炼系统音色（system）：直接用百炼自带的音色，不用复刻。model 必须是这个音色所属的模型，
 * 音色列表见 https://help.aliyun.com/zh/model-studio/qwen-audio-tts-voice-list
 * 账号没有开通某个模型时，接口会返回 403，需要先在百炼控制台开通。
 */
export type VoiceConfig =
  | {file: string}
  | {system: string; model: string; desc: string};

export const voices: Record<string, VoiceConfig> = {
  // 复刻音色示例：把录音放到 assets/voices/myvoice.wav 后取消注释
  // myvoice: {file: 'assets/voices/myvoice.wav'},

  // 百炼系统音色
  anhuan: {system: 'longanhuan_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安欢：热闹、爱笑，适合比赛解说'},
  fengyue: {system: 'longanfengyue_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安风悦：自然、亲切'},
  lingxin: {system: 'longanlingxin_v3.1', model: 'qwen-audio-3.1-tts-plus', desc: '龙安灵心：温柔'},
  // 以下音色属于 qwen-audio-3.1-tts-flash，需要账号开通该模型
  yunhuanhuan: {system: 'yunhuanhuan_v3.1', model: 'qwen-audio-3.1-tts-flash', desc: '云欢欢：高亢、热情'},
  xiaochen: {system: 'xiaxiaochen_v3.1', model: 'qwen-audio-3.1-tts-flash', desc: '夏小晨：元气、明亮'},
};
