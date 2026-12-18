/**
 * 风格样张：把同一个教程按每种风格各截两张图（片头 + 一个代表性步骤），
 * 拼成一张对比图，正式制作前给用户挑风格。
 *
 * 用法：npm run style-frames -- <教程id> [--step N]
 *   --step N  用第 N 步（从 1 开始）做样张；默认用第一个带示意图的步骤
 * 输出：out/checks/style-frames/<教程id>.png（对比图），单张截图在 out/checks/style-frames/<教程id>/
 */
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import type {StyleBoardProps} from '../../src/core/styleboard/StyleBoard';
import {FPS, TITLE_SECONDS, getTimelines} from '../../src/core/timing';
import type {AudioManifest, TutorialData} from '../../src/core/types';
import {tutorials} from '../../src/topics';

type StyleName = NonNullable<TutorialData['style']>;

/** 可选的风格；新增风格时在这里加一项 */
const STYLES: {name: StyleName; label: string; desc: string; portraitOnly?: boolean}[] = [
  {name: 'default', label: 'A 科技深色', desc: '深蓝底、白字，适合电脑和编程教学'},
  {name: 'cartoon', label: 'B 卡通森林', desc: '森林运动会、小动物，适合小学生数学', portraitOnly: true},
];

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const stepArg = args.find((a) => a.startsWith('--step'));
const stepNo = stepArg ? Number(stepArg.split('=')[1] ?? args[args.indexOf(stepArg) + 1]) : undefined;

const tutorial = tutorials.find((t) => t.id === id);
if (!tutorial) {
  console.error(`找不到教程 "${id}"。用法：npm run style-frames -- <教程id> [--step N]`);
  process.exit(1);
}
const portrait = tutorial.orientation === 'portrait';

const manifestPath = path.join('public', 'audio', tutorial.id, 'manifest.json');
const audio: AudioManifest | null = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, 'utf-8'))
  : null;

// 选步骤，并取这一步 80% 处的帧（动画基本都出来了）
const stepIndex =
  stepNo !== undefined ? stepNo - 1 : Math.max(0, tutorial.steps.findIndex((s) => s.visual));
if (!(stepIndex >= 0 && stepIndex < tutorial.steps.length)) {
  console.error(`--step 超出范围：这个教程只有 ${tutorial.steps.length} 步`);
  process.exit(1);
}
const timelines = getTimelines(tutorial, audio, FPS);
const titleFrames = Math.round(TITLE_SECONDS * FPS);
const stepStart = titleFrames + timelines.slice(0, stepIndex).reduce((n, t) => n + t.durationInFrames, 0);
const stepFrame = stepStart + Math.floor(timelines[stepIndex].durationInFrames * 0.8);
const titleFrame = titleFrames - 20;

const styles = STYLES.filter((s) => portrait || !s.portraitOnly);
const skipped = STYLES.filter((s) => !styles.includes(s));

// 截图先放 public/（对比图要用 staticFile 读取），拼完再挪到 out/
const pubDir = path.join('public', 'style-frames', tutorial.id);
const outDir = path.join('out', 'checks', 'style-frames', tutorial.id);
rmSync(pubDir, {recursive: true, force: true});
rmSync(outDir, {recursive: true, force: true});
mkdirSync(pubDir, {recursive: true});
mkdirSync(outDir, {recursive: true});

const npx = (cmdArgs: string[]) => {
  // 直接用 node 运行 Remotion 命令行，不经过 shell，参数不用转义
  const cli = path.join('node_modules', '@remotion', 'cli', 'remotion-cli.js');
  const r = spawnSync(process.execPath, [cli, ...cmdArgs, '--log=error'], {stdio: 'inherit'});
  if (r.status !== 0) {
    console.error(`命令失败：npx remotion ${cmdArgs.join(' ')}`);
    process.exit(1);
  }
};

const board: StyleBoardProps = {title: tutorial.title, portrait, columns: []};
for (const s of styles) {
  const propsFile = path.join(outDir, `${s.name}.props.json`);
  writeFileSync(propsFile, JSON.stringify({tutorial: {...tutorial, style: s.name}}));
  const shots = [
    {frame: titleFrame, file: `${s.name}-title.png`, caption: '片头'},
    {frame: stepFrame, file: `${s.name}-step.png`, caption: `第 ${stepIndex + 1} 步：${tutorial.steps[stepIndex].title}`},
  ];
  for (const shot of shots) {
    console.log(`截图：${s.label} ${shot.caption}（帧 ${shot.frame}）`);
    npx(['still', tutorial.id, path.join(pubDir, shot.file), `--frame=${shot.frame}`, `--props=${propsFile}`]);
  }
  board.columns.push({
    label: s.label,
    desc: s.desc,
    images: shots.map((shot) => ({file: `style-frames/${tutorial.id}/${shot.file}`, caption: shot.caption})),
  });
}

const boardProps = path.join(outDir, 'board.props.json');
writeFileSync(boardProps, JSON.stringify(board));
const boardFile = path.join('out', 'checks', 'style-frames', `${tutorial.id}.png`);
console.log('拼对比图…');
npx(['still', 'style-board', boardFile, `--props=${boardProps}`]);

cpSync(pubDir, outDir, {recursive: true});
rmSync(pubDir, {recursive: true, force: true});

console.log(`完成：${boardFile}`);
if (skipped.length) {
  console.log(`横屏不支持的风格已跳过：${skipped.map((s) => s.label).join('、')}`);
}
