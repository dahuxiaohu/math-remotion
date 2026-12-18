/**
 * 排查百炼语音接口权限：依次测试声音复刻接口和系统音色合成。
 * 用法：npm run tts:check
 * 不会打印 API Key。
 */
import {existsSync} from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const key = process.env.DASHSCOPE_API_KEY?.trim();
const ws = process.env.DASHSCOPE_WORKSPACE_ID?.trim();
const model = process.env.TTS_MODEL?.trim() || 'qwen-audio-3.0-tts-plus';

const bases = [
  ...(ws ? [`https://${ws}.cn-beijing.maas.aliyuncs.com`] : []),
  'https://dashscope.aliyuncs.com',
];

const call = async (base: string, path: string, body: unknown) => {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let summary = text.slice(0, 200);
  try {
    const j = JSON.parse(text);
    summary = j.code ? `${j.code}: ${j.message}` : JSON.stringify(j.output ?? j).slice(0, 200);
  } catch {}
  return `HTTP ${res.status} ${summary}`;
};

const main = async () => {
  for (const base of bases) {
    console.log(`\n== ${base.replace(ws ?? '', '<workspace>')}`);
    console.log(
      '声音复刻 list_voice:',
      await call(base, '/api/v1/services/audio/tts/customization', {
        model: 'voice-enrollment',
        input: {action: 'list_voice', page_size: 10, page_index: 0},
      }),
    );
    for (const m of [...new Set([model, 'qwen-audio-3.0-tts-plus', 'qwen-audio-3.1-tts-flash', 'cosyvoice-v3-plus'])]) {
      const voice = m.startsWith('cosyvoice') ? 'longanyang' : 'longanhuan_v3.1';
      console.log(
        `合成 ${m} (系统音色 ${voice}):`,
        await call(base, '/api/v1/services/audio/tts/SpeechSynthesizer', {
          model: m,
          input: {text: '你好。', voice, format: 'wav'},
        }),
      );
    }
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
