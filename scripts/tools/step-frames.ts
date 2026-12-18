/**
 * 打印教程每一步的起止帧，方便挑帧截图检查。
 * 用法：npm run frames -- <教程id>
 */
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {FPS, TITLE_SECONDS, getTimelines, getTotalDurationInFrames} from '../../src/core/timing';
import type {AudioManifest} from '../../src/core/types';
import {tutorials} from '../../src/topics';

const id = process.argv[2];
const tutorial = tutorials.find((t) => t.id === id);
if (!tutorial) {
  console.error(`找不到教程 "${id}"`);
  process.exit(1);
}
const manifestPath = path.join('public', 'audio', tutorial.id, 'manifest.json');
const audio: AudioManifest | null = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, 'utf-8'))
  : null;

let start = Math.round(TITLE_SECONDS * FPS);
getTimelines(tutorial, audio, FPS).forEach((t, i) => {
  const end = start + t.durationInFrames - 1;
  console.log(`步骤 ${i + 1}：帧 ${start}–${end}（${(t.durationInFrames / FPS).toFixed(1)} 秒）${tutorial.steps[i].title}`);
  start += t.durationInFrames;
});
const total = getTotalDurationInFrames(tutorial, FPS, audio);
console.log(`结尾：帧 ${start}–${total - 1}；总时长 ${(total / FPS).toFixed(1)} 秒；配音：${audio ? '有' : '无'}`);
