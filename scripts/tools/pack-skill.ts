/**
 * 打包技能 math-video-explainer：技能说明 + 去掉个人内容的项目模板。
 * 用法：npm run pack-skill
 * 输出（都在 dist/）：
 *   skill-package/math-video-explainer/   解压后的样子，可直接检查
 *   math-video-explainer-含模板.zip        技能 + 模板
 *   math-video-explainer.zip               只有技能说明
 *   math-video-explainer-单文件版.md        所有说明合成一个文件
 *
 * 模板里去掉：.env、家人录音和复刻音色、所有配音/背景音/视频、局域网和 WorkBuddy 那几期。
 * 替换用的文件在 scripts/tools/pack-skill/。
 */
import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const SKILL = 'skills/math-video-explainer';
const DIST = 'dist';
const PKG = path.join(DIST, 'skill-package', 'math-video-explainer');
const TPL = path.join(PKG, 'template');
const OVR = 'scripts/tools/pack-skill';

const read = (f: string) => readFileSync(f, 'utf-8');
const write = (f: string, s: string) => {
  mkdirSync(path.dirname(f), {recursive: true});
  writeFileSync(f, s);
};
/** 字符串替换，找不到原文就报错（防止项目改了而打包脚本没跟上） */
const replaceIn = (f: string, from: string, to: string) => {
  const s = read(f);
  if (!s.includes(from)) throw new Error(`${f} 里找不到要替换的内容：${from.slice(0, 60)}`);
  write(f, s.replace(from, to));
};

// 1. 清空并复制
rmSync(path.join(DIST, 'skill-package'), {recursive: true, force: true});
cpSync(SKILL, PKG, {recursive: true});
for (const f of ['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json', '.gitignore', '.env.example']) {
  cpSync(f, path.join(TPL, f));
}
cpSync('src', path.join(TPL, 'src'), {recursive: true});
cpSync('scripts', path.join(TPL, 'scripts'), {recursive: true});
cpSync('.kiro/steering/tutorial-video.md', path.join(TPL, '.kiro/steering/tutorial-video.md'));
for (const d of ['public/bgm', 'assets/voices', 'assets/texts', 'out/math', 'out/checks']) {
  write(path.join(TPL, d, '.gitkeep'), '');
}

// 2. 去掉个人内容
for (const f of [
  'src/topics/computer/lan-game.ts',
  'src/topics/computer/LanGameSummary.tsx',
  'src/topics/workbuddy',
  'scripts/tts/voices.local.ts',
  'scripts/tools/pack-skill',
  'scripts/tools/pack-skill.ts',
]) {
  rmSync(path.join(TPL, f), {recursive: true, force: true});
}
cpSync(path.join(OVR, 'voices.ts'), path.join(TPL, 'scripts/tts/voices.ts'));
cpSync(path.join(OVR, 'topics-index.ts'), path.join(TPL, 'src/topics/index.ts'));
cpSync(path.join(OVR, 'MathSummary.tsx'), path.join(TPL, 'src/topics/math/MathSummary.tsx'));
cpSync(path.join(OVR, 'README.md'), path.join(TPL, 'README.md'));

const root = path.join(TPL, 'src/Root.tsx');
replaceIn(root, "import {LanGameSummary} from './topics/computer/LanGameSummary';\nimport {WorkbuddySummary} from './topics/workbuddy/WorkbuddySummary';", "import {MathSummary} from './topics/math/MathSummary';");
replaceIn(
  root,
  /\s*<Composition\s+id="workbuddy-summary"[\s\S]*?\/>/.exec(read(root))![0],
  '',
);
replaceIn(root, 'id="lan-game-summary"\n        component={LanGameSummary}', 'id="math-summary"\n        component={MathSummary}');

const steering = path.join(TPL, '.kiro/steering/tutorial-video.md');
replaceIn(steering, '    computer/  电脑和编程教学（lan-game、python-list-comprehension）\n    workbuddy/ WorkBuddy 相关\n', '    computer/  电脑和编程教学（python-list-comprehension）\n');
replaceIn(steering, 'out/           出片结果：math/、computer/、workbuddy/、', 'out/           出片结果：math/、computer/、');

replaceIn(
  path.join(PKG, 'SKILL.md'),
  '按 `references/remotion-pipeline.md` 用 Remotion 制作 MP4。',
  '按 `references/remotion-pipeline.md` 用 Remotion 制作 MP4。技能包里的 `template/` 是现成的项目模板（含 2D 卡通和 3D 运动场场景、配音和检查脚本），优先把它复制到工作目录，运行 `npm install` 后在 `src/topics/math/` 新建这道题的数据文件；只有模板里没有合适场景时才新写场景组件。使用说明见 `template/README.md`。',
);

// 3. 检查：不能有密钥、家人信息、音视频
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => {
    const p = path.join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(PKG);
// 真密钥是 sk- 加一长串字母数字；.env.example 里的"sk-在这里填写"不算
const bad = /sk-[A-Za-z0-9]{16,}|哥哥|弟弟|妈妈|爸爸|noise1/;
const problems = files.filter((f) => /\.(wav|mp3|m4a|mp4|env)$/i.test(f) || path.basename(f) === '.env' || bad.test(read(f)));
if (problems.length) {
  console.log('发现不该打包的内容：\n' + problems.join('\n'));
  process.exit(1);
}

// 4. 单文件版
let single = read(path.join(PKG, 'SKILL.md')).replace(/references\/([a-z-]+)\.md/g, '本文后面的附录「$1」') + '\n---\n\n# 附录\n';
for (const n of ['outline-template', 'narration-rules', 'scene-recipes', 'remotion-pipeline', 'storyboard-only', 'qa-checklist']) {
  single += `\n## 附录「${n}」\n\n` + read(path.join(SKILL, 'references', `${n}.md`)).replace(/^# /gm, '### ');
}
write(path.join(DIST, 'math-video-explainer-单文件版.md'), single);

// 5. 压缩包（用 Windows 自带的 PowerShell 压缩）
const zip = (src: string, out: string) => {
  rmSync(out, {force: true});
  execFileSync('powershell', ['-NoProfile', '-Command', `$ProgressPreference='SilentlyContinue'; Compress-Archive -Path '${src}' -DestinationPath '${out}'`]);
};
zip(PKG, path.join(DIST, 'math-video-explainer-含模板.zip'));
zip(SKILL, path.join(DIST, 'math-video-explainer.zip'));

console.log(`完成：${files.length} 个文件，敏感内容检查通过。输出在 ${DIST}/`);
if (!existsSync(path.join(DIST, 'math-video-explainer-含模板.zip'))) process.exit(1);
