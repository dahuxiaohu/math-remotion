/**
 * 为教程生成配音（阿里云百炼 Qwen-Audio-TTS + 声音复刻）
 *
 * 用法：npm run tts -- <教程id> --voice <音色名> [--force]
 *   --voice 必填，音色名见 scripts/tts/voices.ts（系统音色如 anhuan；私人音色见本机的 voices.local.ts）
 *   --force  忽略缓存，全部重新生成
 *
 * API Key 等配置写在项目根目录的 .env 中，见 .env.example。
 * 每句旁白单独生成一个 wav，文件名是内容哈希：旁白没改的句子不会重复调用接口。
 */
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import os from 'node:os';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {splitSentences} from '../../src/core/sentences';
import type {AudioManifest} from '../../src/core/types';
import {tutorials} from '../../src/topics';
import {voices, type VoiceConfig} from './voices';
import {localVoices} from './voices.local';

const availableVoices: Record<string, VoiceConfig> = {...voices, ...localVoices};

const ROOT = process.cwd();
const ENV_FILE = path.join(ROOT, '.env');
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

class UserError extends Error {}

const readEnv = (name: string): string | undefined => {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
};

const API_KEY = readEnv('DASHSCOPE_API_KEY');
const WORKSPACE_ID = readEnv('DASHSCOPE_WORKSPACE_ID');
const BASE_URL =
  readEnv('DASHSCOPE_BASE_URL') ??
  (WORKSPACE_ID ? `https://${WORKSPACE_ID}.cn-beijing.maas.aliyuncs.com` : 'https://dashscope.aliyuncs.com');
const MODEL = readEnv('TTS_MODEL') ?? 'qwen-audio-3.0-tts-plus';
// 变量存在但为空时表示不发送 instruction
const INSTRUCTION =
  process.env.TTS_INSTRUCTION === undefined
    ? '请用普通话，语速适中，像老师讲课一样清晰自然地讲解。'
    : process.env.TTS_INSTRUCTION.trim();

const VOICE_CACHE_FILE = path.join(ROOT, '.tts', 'voice.json');

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- HTTP ----------

type ApiResponse = {
  output?: {
    voice_id?: string;
    status?: string;
    audio?: {url?: string};
  };
  code?: string;
  message?: string;
  request_id?: string;
};

const post = async (
  pathname: string,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Promise<ApiResponse> => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(BASE_URL + pathname, {
      method: 'POST',
      headers: {Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json', ...extraHeaders},
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let json: ApiResponse | undefined;
    try {
      json = JSON.parse(text) as ApiResponse;
    } catch {
      json = undefined;
    }
    if (res.ok && json) return json;

    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < 4) {
      console.warn(`  接口返回 HTTP ${res.status}，${attempt * 2} 秒后重试…`);
      await sleep(2000 * attempt);
      continue;
    }
    const detail = json ? `${json.code ?? ''} ${json.message ?? ''}`.trim() : text.slice(0, 300);
    throw new Error(
      `请求 ${pathname} 失败：HTTP ${res.status} ${detail}（request_id=${json?.request_id ?? '-'}）`,
    );
  }
};

// ---------- 声音复刻 ----------

const ENROLL_PATH = '/api/v1/services/audio/tts/customization';
const ENROLL_MODEL = 'voice-enrollment';
// 按录音内容哈希缓存：同一段录音只复刻一次，换了录音会自动重新复刻
const voiceCacheKey = (audio: Buffer) =>
  `${MODEL}|${createHash('sha1').update(audio).digest('hex').slice(0, 16)}`;

/** 把本地录音上传到百炼临时存储（48 小时有效），返回 oss:// 地址 */
const uploadTempFile = async (absPath: string): Promise<string> => {
  const res = await fetch(`${BASE_URL}/api/v1/uploads?action=getPolicy&model=${ENROLL_MODEL}`, {
    headers: {Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json'},
  });
  if (!res.ok) throw new Error(`获取上传凭证失败：HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  const p = ((await res.json()) as {data: Record<string, string>}).data;

  // OSS 的 key 里避免中文等特殊字符
  const key = `${p.upload_dir}/${createHash('sha1').update(absPath).digest('hex').slice(0, 12)}${path.extname(absPath)}`;
  const form = new FormData();
  form.append('OSSAccessKeyId', p.oss_access_key_id);
  form.append('Signature', p.signature);
  form.append('policy', p.policy);
  form.append('x-oss-object-acl', p.x_oss_object_acl);
  form.append('x-oss-forbid-overwrite', p.x_oss_forbid_overwrite);
  form.append('key', key);
  form.append('success_action_status', '200');
  form.append('file', new Blob([readFileSync(absPath)]), path.basename(key));
  const up = await fetch(p.upload_host, {method: 'POST', body: form});
  if (!up.ok) throw new Error(`上传录音失败：HTTP ${up.status} ${(await up.text()).slice(0, 300)}`);
  return `oss://${key}`;
};

const readVoiceCache = (): Record<string, string> =>
  existsSync(VOICE_CACHE_FILE) ? JSON.parse(readFileSync(VOICE_CACHE_FILE, 'utf-8')) : {};

const writeVoiceCache = (cache: Record<string, string>) => {
  mkdirSync(path.dirname(VOICE_CACHE_FILE), {recursive: true});
  writeFileSync(VOICE_CACHE_FILE, JSON.stringify(cache, null, 2));
};

const waitForVoiceReady = async (voiceId: string) => {
  for (let i = 0; i < 60; i++) {
    const res = await post(ENROLL_PATH, {
      model: 'voice-enrollment',
      input: {action: 'query_voice', voice_id: voiceId},
    });
    const status = res.output?.status;
    if (status === 'OK') return;
    if (status === 'UNDEPLOYED') {
      throw new UserError(`音色 ${voiceId} 审核未通过，请换一段录音后重试（删除 .tts/voice.json）。`);
    }
    console.log(`  音色状态：${status ?? '未知'}，5 秒后再查…`);
    await sleep(5000);
  }
  throw new UserError(`音色 ${voiceId} 等待超时，请稍后重新运行。`);
};

/** 返回合成用的音色 ID 和模型：系统音色直接用，复刻音色按需复刻 */
const resolveVoice = async (speaker: string): Promise<{voice: string; model: string}> => {
  const config = availableVoices[speaker];
  if ('system' in config) {
    console.log(`使用百炼系统音色 ${config.desc}（${config.system}，模型 ${config.model}）`);
    return {voice: config.system, model: config.model};
  }
  return {voice: await resolveClonedVoice(speaker, config.file), model: MODEL};
};

const resolveClonedVoice = async (speaker: string, file: string): Promise<string> => {
  const absPath = path.join(ROOT, file);
  if (!existsSync(absPath)) {
    throw new UserError(`找不到 ${speaker} 的原始录音：${file}`);
  }
  const cacheKey = voiceCacheKey(readFileSync(absPath));

  const cache = readVoiceCache();
  const cached = cache[cacheKey];
  if (cached) {
    console.log(`使用已复刻的音色 ${speaker}：${cached}`);
    await waitForVoiceReady(cached);
    return cached;
  }

  console.log(`上传 ${speaker} 的原始录音…`);
  const audioUrl = await uploadTempFile(absPath);
  console.log(`复刻音色（目标模型 ${MODEL}）…`);
  const res = await post(
    ENROLL_PATH,
    {
      model: ENROLL_MODEL,
      input: {
        action: 'create_voice',
        target_model: MODEL,
        prefix: speaker,
        audio: audioUrl,
        language_hints: ['zh'],
        max_prompt_audio_length: 20,
      },
    },
    {'X-DashScope-OssResourceResolve': 'enable'},
  );
  const voiceId = res.output?.voice_id;
  if (!voiceId) throw new Error(`复刻接口没有返回 voice_id：${JSON.stringify(res).slice(0, 300)}`);
  cache[cacheKey] = voiceId;
  writeVoiceCache(cache);
  console.log(`  已创建音色：${voiceId}`);
  await waitForVoiceReady(voiceId);
  return voiceId;
};

// ---------- 语音合成 ----------

const synthesize = async (text: string, voice: string, instruction: string, model: string): Promise<Buffer> => {
  const input: Record<string, unknown> = {
    text,
    voice,
    format: 'wav',
    sample_rate: 24000,
    language_hints: ['zh'],
  };
  if (instruction) input.instruction = instruction;

  const res = await post('/api/v1/services/audio/tts/SpeechSynthesizer', {model, input});
  const url = res.output?.audio?.url;
  if (!url) throw new Error(`合成接口没有返回音频地址：${JSON.stringify(res).slice(0, 300)}`);

  const audio = await fetch(url);
  if (!audio.ok) throw new Error(`下载音频失败：HTTP ${audio.status}`);
  return Buffer.from(await audio.arrayBuffer());
};

/** 读取 WAV 的时长（秒） */
const wavDurationSeconds = (buf: Buffer): number => {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('返回的音频不是 WAV 格式');
  }
  let byteRate = 0;
  for (let i = 12; i + 8 <= buf.length; ) {
    const id = buf.toString('ascii', i, i + 4);
    let size = buf.readUInt32LE(i + 4);
    if (id === 'fmt ') byteRate = buf.readUInt32LE(i + 16);
    if (id === 'data') {
      if (!byteRate) throw new Error('WAV 缺少 fmt 信息');
      // 流式生成的 WAV 可能把 data 长度写成占位值，按实际剩余字节计算
      const available = buf.length - (i + 8);
      if (size === 0 || size > available) size = available;
      return size / byteRate;
    }
    i += 8 + size + (size % 2);
  }
  throw new Error('WAV 缺少 data 段');
};

// ---------- 变调 ----------

const FFMPEG = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe');

/** 升降调（半音），时长不变：asetrate 改音高，atempo 把速度拉回来 */
const shiftPitch = (wav: Buffer, semitones: number): Buffer => {
  if (!existsSync(FFMPEG)) throw new Error(`找不到 ffmpeg：${FFMPEG}`);
  const sampleRate = readPcm(wav).fmt.readUInt32LE(4);
  const f = Math.pow(2, semitones / 12);
  const tmpIn = path.join(os.tmpdir(), `tts-pitch-in-${process.pid}.wav`);
  const tmpOut = path.join(os.tmpdir(), `tts-pitch-out-${process.pid}.wav`);
  writeFileSync(tmpIn, wav);
  execFileSync(FFMPEG, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', tmpIn,
    '-af', `asetrate=${Math.round(sampleRate * f)},aresample=${sampleRate},atempo=${(1 / f).toFixed(5)}`,
    '-ac', '1', '-c:a', 'pcm_s16le', tmpOut,
  ]);
  const out = readFileSync(tmpOut);
  rmSync(tmpIn);
  rmSync(tmpOut);
  return out;
};

// ---------- 文本文件 → 单个音频 ----------

type Pcm = {fmt: Buffer; data: Buffer; byteRate: number; blockAlign: number};

const readPcm = (buf: Buffer): Pcm => {
  let fmt: Buffer | undefined;
  for (let i = 12; i + 8 <= buf.length; ) {
    const id = buf.toString('ascii', i, i + 4);
    let size = buf.readUInt32LE(i + 4);
    if (id === 'fmt ') fmt = buf.subarray(i + 8, i + 8 + size);
    if (id === 'data') {
      if (!fmt) throw new Error('WAV 缺少 fmt 信息');
      const available = buf.length - (i + 8);
      if (size === 0 || size > available) size = available;
      return {fmt, data: buf.subarray(i + 8, i + 8 + size), byteRate: fmt.readUInt32LE(8), blockAlign: fmt.readUInt16LE(12)};
    }
    i += 8 + size + (size % 2);
  }
  throw new Error('WAV 缺少 data 段');
};

const writeWav = (fmt: Buffer, data: Buffer): Buffer => {
  const header = Buffer.alloc(12);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(4 + 8 + fmt.length + 8 + data.length, 4);
  header.write('WAVE', 8, 'ascii');
  const fmtHead = Buffer.alloc(8);
  fmtHead.write('fmt ', 0, 'ascii');
  fmtHead.writeUInt32LE(fmt.length, 4);
  const dataHead = Buffer.alloc(8);
  dataHead.write('data', 0, 'ascii');
  dataHead.writeUInt32LE(data.length, 4);
  return Buffer.concat([header, fmtHead, fmt, dataHead, data]);
};

/**
 * npm run tts -- --text=<文本文件> --voice <音色名> [--out=<输出wav>] [--force]
 * 按句合成后拼成一个 wav：句间停顿 0.4 秒，空行分段处停顿 0.9 秒。
 * 每句的音频缓存在 .tts/text/，改了某句只重新合成那一句。
 */
const synthesizeTextFile = async (textFile: string, speaker: string | undefined, args: string[]) => {
  const speakers = Object.keys(availableVoices).join(', ');
  if (!speaker || !availableVoices[speaker]) {
    throw new UserError(`请用 --voice 指定用谁的音色。可用的音色：${speakers}`);
  }
  if (!existsSync(textFile)) throw new UserError(`找不到文本文件：${textFile}`);
  if (!API_KEY || API_KEY.includes('在这里')) {
    throw new UserError('请在 .env 中填写 DASHSCOPE_API_KEY（百炼 API Key）。');
  }
  const force = args.includes('--force');
  const outFile =
    args.find((a) => a.startsWith('--out='))?.slice('--out='.length) ??
    path.join('out', 'audio', `${path.basename(textFile, path.extname(textFile))}-${speaker}.wav`);
  const instruction = readEnv('TTS_TEXT_INSTRUCTION') ?? INSTRUCTION;

  const {voice, model} = await resolveVoice(speaker);
  console.log(`音色：${speaker}`);

  // 空行分段；段内按句末标点和换行切句
  const paragraphs = readFileSync(textFile, 'utf-8')
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((p) => p.split('\n').flatMap((line) => splitSentences(line)))
    .filter((p) => p.length > 0);

  const cacheDir = path.join(ROOT, '.tts', 'text');
  mkdirSync(cacheDir, {recursive: true});
  const parts: Buffer[] = [];
  let fmt: Buffer | undefined;
  let byteRate = 0;
  let blockAlign = 0;
  let generated = 0;

  const silence = (seconds: number) => Buffer.alloc(Math.round((byteRate * seconds) / blockAlign) * blockAlign);

  for (const [pi, sentences] of paragraphs.entries()) {
    for (const [si, text] of sentences.entries()) {
      const hash = createHash('sha1').update(JSON.stringify([model, voice, instruction, text])).digest('hex').slice(0, 16);
      const cached = path.join(cacheDir, `${hash}.wav`);
      if (force || !existsSync(cached)) {
        console.log(`  生成：${text}`);
        writeFileSync(cached, await synthesize(text, voice, instruction, model));
        generated++;
      } else {
        console.log(`  缓存：${text}`);
      }
      const pcm = readPcm(readFileSync(cached));
      if (!fmt) ({fmt, byteRate, blockAlign} = pcm);
      else if (!pcm.fmt.equals(fmt)) throw new Error(`"${text}" 的音频格式和其他句子不一致`);
      if (parts.length) parts.push(silence(si === 0 && pi > 0 ? 0.9 : 0.4));
      parts.push(pcm.data);
    }
  }
  if (!fmt) throw new UserError('文本文件里没有内容。');

  const data = Buffer.concat(parts);
  mkdirSync(path.dirname(path.resolve(outFile)), {recursive: true});
  writeFileSync(outFile, writeWav(fmt, data));
  console.log(`\n完成：新生成 ${generated} 句，总长 ${(data.length / byteRate).toFixed(1)} 秒。\n输出：${outFile}`);
};

// ---------- 主流程 ----------

const main = async () => {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  let speaker: string | undefined;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--voice') speaker = args[++i];
    else if (a.startsWith('--voice=')) speaker = a.slice('--voice='.length);
    else if (!a.startsWith('--')) positional.push(a);
  }
  const textFile = args.find((a) => a.startsWith('--text='))?.slice('--text='.length);
  if (textFile) return synthesizeTextFile(textFile, speaker, args);

  const id = positional[0];
  const ids = tutorials.map((t) => t.id).join(', ');
  const speakers = Object.keys(availableVoices).join(', ');
  const usage = `用法：npm run tts -- <教程id> --voice <音色名> [--force]\n可用的教程：${ids}\n可用的音色：${speakers}`;

  if (!id) throw new UserError(usage);
  const tutorial = tutorials.find((t) => t.id === id);
  if (!tutorial) throw new UserError(`找不到教程 "${id}"。\n${usage}`);
  if (!speaker) throw new UserError(`请用 --voice 指定用谁的音色。\n${usage}`);
  if (!availableVoices[speaker]) throw new UserError(`没有名为 "${speaker}" 的音色。\n${usage}`);
  if (!API_KEY || API_KEY.includes('在这里')) {
    throw new UserError('请在 .env 中填写 DASHSCOPE_API_KEY（百炼 API Key）。');
  }

  const {voice, model} = await resolveVoice(speaker);
  console.log(`音色：${speaker}`);
  // 教程里单独设置的朗读风格优先
  const instruction = tutorial.ttsInstruction ?? INSTRUCTION;
  const outDir = path.join(ROOT, 'public', 'audio', id);
  mkdirSync(outDir, {recursive: true});

  const manifest: AudioManifest = {version: 1, tutorialId: id, model, voice, steps: []};
  const used = new Set<string>();
  let generated = 0;
  let total = 0;

  const pitch = tutorial.ttsPitchSemitones ?? 0;
  if (pitch) console.log(`降调处理：${pitch} 个半音`);

  for (const [stepIndex, step] of tutorial.steps.entries()) {
    console.log(`\n步骤 ${stepIndex + 1}：${step.title}`);
    const sentences = [];
    for (const text of splitSentences(step.narration)) {
      // 不变调时哈希保持旧格式，已有缓存继续有效
      const hashInput = pitch ? [model, voice, instruction, text, pitch] : [model, voice, instruction, text];
      const hash = createHash('sha1').update(JSON.stringify(hashInput)).digest('hex').slice(0, 16);
      const fileName = `${hash}.wav`;
      const absPath = path.join(outDir, fileName);
      used.add(fileName);

      if (force || !existsSync(absPath)) {
        console.log(`  生成：${text}`);
        const wav = await synthesize(text, voice, instruction, model);
        writeFileSync(absPath, pitch ? shiftPitch(wav, pitch) : wav);
        generated++;
      } else {
        console.log(`  缓存：${text}`);
      }
      const durationInSeconds = Number(wavDurationSeconds(readFileSync(absPath)).toFixed(3));
      total += durationInSeconds;
      sentences.push({text, file: `audio/${id}/${fileName}`, durationInSeconds});
    }
    manifest.steps.push({sentences});
  }

  writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  // 删除旁白修改后不再使用的旧音频
  for (const f of readdirSync(outDir)) {
    if (f.endsWith('.wav') && !used.has(f)) rmSync(path.join(outDir, f));
  }

  console.log(
    `\n完成：新生成 ${generated} 句，配音总长 ${total.toFixed(1)} 秒。` +
      `\n清单：public/audio/${id}/manifest.json`,
  );
};

main().catch((err: unknown) => {
  console.error(`\n✖ ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
