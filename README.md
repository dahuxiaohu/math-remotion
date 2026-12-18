# Remotion 教程视频模板

一个用 [Remotion](https://www.remotion.dev/) 制作中文教程视频的项目模板。内容由 TypeScript 数据文件驱动，支持数学动画讲解、编程/电脑教学、逐句字幕、阿里云百炼配音，以及 2D 卡通和 3D 黏土玩具风格。

> 这个公开仓库不包含 API Key、配音、背景音乐、原始录音、录屏或成片视频。

## 特色

- **数据驱动**：一道视频对应一个数据文件，标题、旁白、分幕和总结清晰分开。
- **题材分类**：`src/topics/math/` 放数学讲解，`src/topics/computer/` 放电脑教学；公共组件放在 `src/core/`。
- **动画风格**：
  - `src/styles/cartoon/`：2D 卡通角色和森林场景。
  - `src/styles/three/`：3D 运动场、原创角色、镜头和光影。
- **配音缓存**：每句单独生成。改一段旁白时，只重新合成改过的句子。
- **风格样张**：可以先生成不同风格的关键帧，再决定正式制作方向。
- **技能包**：`skills/math-video-explainer/` 提供小学、初中、高中数学题动画讲解的工作流程；`npm run pack-skill` 可重新打包。

## 项目结构

```text
src/
├── core/        公共模板：片头、分幕、结尾、字幕、进度条、主题、总结卡片
├── styles/      画风：cartoon/（2D）、three/（3D）
└── topics/
    ├── math/      数学题数据和专用场景
    ├── computer/  电脑教学数据和专用场景
    └── index.ts   所有视频登记处
scripts/
├── tts/         阿里云百炼配音和音色设置
└── tools/       帧号、风格样张、技能打包工具
assets/          本机原始素材（已忽略，不上传）
public/          渲染用素材：配音和背景音乐（已忽略，不上传）
out/             本机输出的视频和检查截图（已忽略，不上传）
```

## 快速开始

### 1. 安装

需要 Node.js 18 或更高版本。

```bash
npm install
```

### 2. 预览

```bash
npm run dev
```

在 Remotion Studio 中选择一个 Composition，例如 `race-track-3d`。

### 3. 类型检查和截图

```bash
npx tsc
npm run frames -- race-track-3d
npx remotion still race-track-3d out/checks/check.png --frame=540
```

### 4. 出片

```bash
npx remotion render race-track-3d out/math/race-track-3d.mp4
```

## 配音（可选）

1. 把 `.env.example` 复制成 `.env`，填写自己的阿里云百炼 API Key 和业务空间 ID。
2. 使用公开的系统音色：

```bash
npm run tts -- race-track-3d --voice anhuan
```

可用系统音色在 `scripts/tts/voices.ts` 中登记。

如需使用私人复刻音色，在本机创建 `scripts/tts/voices.local.ts`，并把原始录音放在 `assets/voices/`。这两个位置已被 Git 忽略，请不要把私人录音或 API Key 提交到公开仓库。

## 做一道新题

1. 在 `src/topics/math/` 新建 `<题目-id>.ts`，参考 `race-track-3d.ts`。
2. 在 `src/topics/index.ts` 登记。
3. 新场景放进对应的 `src/topics/<分类>/`；可以复用的部分再抽到 `src/core/` 或 `src/styles/`。
4. 运行 `npx tsc`，截图检查，按需要生成配音，然后出片。

详细流程见 `.kiro/steering/tutorial-video.md` 和 `skills/math-video-explainer/SKILL.md`。

## 公开仓库说明

本仓库只包含代码、通用示例、文档和空目录占位文件。`.gitignore` 会排除：

- `.env` 和 API Key；
- 私人复刻音色的登记文件及原始录音；
- 配音、背景音乐、录屏和渲染结果；
- 本机备份和依赖目录。

角色均为原创角色，请不要替换为已有动画、游戏或品牌角色。

## 许可证

暂未选择开源许可证。若你希望其他人能复用或贡献代码，建议在发布前选择一个许可证，例如 MIT。
