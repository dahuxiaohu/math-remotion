# 教程视频项目规则

本项目用 Remotion 4 制作教程视频。每个视频由一个数据文件驱动，公共模板和各类题材分开存放。

## 目录结构

```
src/
  core/        公共模板：Tutorial、timing、types、sentences、theme；scenes/（片头、每一步、结尾）；
               components/（字幕、进度条、淡入淡出、要点、代码块、算式）；summary/（5 秒总结卡片）；styleboard/
  styles/      画风，多个题材共用：cartoon/（2D 卡通角色和森林）、three/（3D 运动场和角色）
  topics/      按需求分类，每类放自己的数据文件和专用示意图
    math/      数学讲解（math-ring-width、race-track、race-track-3d）
    computer/  电脑和编程教学（lan-game、python-list-comprehension）
    workbuddy/ WorkBuddy 相关
    index.ts   登记所有视频
  Root.tsx     注册 Composition
scripts/
  tts/         配音：tts.ts、voices.ts、tts-diagnose.ts
  tools/       step-frames.ts、style-frames.ts
assets/        不参与渲染的原始素材：voices/（复刻录音）、texts/（配音文字稿）、recordings/（录屏等）
public/        渲染要用的素材：audio/<id>/（配音，自动生成）、bgm/（背景音）
out/           出片结果：math/、computer/、workbuddy/、audio/（单独配音）、checks/（检查截图，可随时清空）
dist/          技能包和模板包
skills/        技能源文件
backup/        整理前的备份
```

新增一类需求时，在 `src/topics/` 下建子文件夹，出片放到 `out/<同名>/`。只在某一类里用到的组件放在该类文件夹里；两类以上都用到时再移到 `core/` 或 `styles/`。

## 用户要求"做一个关于 X 的教程视频"时
1. 先写大纲（标题、4~7 个步骤、每步一句话要点），给用户确认后再写文件。
2. 在 `src/topics/<分类>/<kebab-case-id>.ts` 新建文件，导出一个 `TutorialData`（类型见 `src/core/types.ts`）。
3. 在 `src/topics/index.ts` 的 `tutorials` 数组里登记。
   - 用户没指定风格时，先运行 `npm run style-frames -- <id> [--step N]`，把 `out/checks/style-frames/<id>.png`（每种风格一列：片头 + 一个代表性步骤）给用户看，**等用户选定风格后**再把 `style` 写进数据文件、生成配音和出片。卡通风格只支持竖屏，横屏时会自动跳过。新增风格要在 `scripts/tools/style-frames.ts` 的 `STYLES` 里登记。
4. 运行 `npx tsc` 检查类型，用 `npm run frames -- <id>` 查看每一步的起止帧，再用 `npx remotion still <id> out/checks/<id>-<帧号>.png --frame=<帧号>` 渲染关键帧并查看截图，确认没有文字溢出。截图每次用新文件名，检查完可以删掉。
5. 需要配音时运行 `npm run tts -- <id> --voice <音色名>`（阿里云百炼 Qwen-Audio-TTS，配置在 `.env`，模板见 `.env.example`）。音频和清单写入 `public/audio/<id>/`，渲染时自动加载，每页时长跟随音频长度。修改旁白后要重新运行；没改的句子走缓存，不会重复调用接口。
6. 告诉用户预览命令 `npm run dev` 和渲染命令 `npx remotion render <id> out/<分类>/<id>.mp4`。

## 配音相关
- 只要一段文字的配音（不做视频）时：把文字写进 `assets/texts/<名字>.txt`（空行分段），运行 `npm run tts -- --text=assets/texts/<名字>.txt --voice <音色名>`，默认输出 `out/audio/<名字>-<音色名>.wav`（可用 `--out=` 指定）。朗读风格可用环境变量 `TTS_TEXT_INSTRUCTION` 覆盖。
- 音色登记在 `scripts/tts/voices.ts`：百炼系统音色 anhuan、fengyue、lingxin；私人复刻音色只登记在本机的 `scripts/tts/voices.local.ts`（不上传）。**每次做新视频或重新生成配音前，必须先问用户这次用谁的音色**，不要自己默认选一个。在大纲确认时一并询问。
- 新增复刻音色：录音放到 `assets/voices/`，只在本机的 `scripts/tts/voices.local.ts` 里加一项，名字用小写字母和数字（不超过 10 个字符）。
- 不要读取、打印或在回复中展示 `.env` 里的 API Key。
- 字幕和配音都用 `src/core/sentences.ts` 的 `splitSentences` 切句，不要另写切句逻辑。

## 内容规范
- `narration`（旁白/字幕）：口语化，每步 2~3 句，句子以 。！？ 结尾（字幕按这些标点切分）。每句不超过 30 字。
- `bullets`：每步最多 4 条，每条不超过 14 个字。
- `code`：不超过 12 行，每行不超过 60 个字符。`language` 用 prism 支持的名字（python、tsx、javascript、typescript、json、yaml、go、rust、cpp 等）。`highlightLines` 指向本步骤要讲的重点行。
- 只有要点的步骤会大字号居中显示；同时有要点和代码时，要点在左、代码在右。
- 时长默认按旁白字数和代码长度自动估算（`src/core/timing.ts`），只在需要时设置 `durationInSeconds`。
- `id` 只能用小写字母、数字和连字符。
- 角色只用原创角色，不画已有动画、游戏、品牌里的角色或其仿版。

## 修改模板时
- 颜色和字体只改 `src/core/theme.ts`。
- 动画必须由 `useCurrentFrame()` 驱动（`interpolate` / `spring`），不要用 CSS transition 或 animation，否则渲染结果不正确。
- 所有 `@remotion/*` 包和 `remotion` 的版本必须完全一致。
