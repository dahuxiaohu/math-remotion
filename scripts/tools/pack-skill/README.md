# 数学题动画讲解 · 视频模板

这是技能 `math-video-explainer` 配套的 Remotion 项目模板。模板代码负责"怎么做出画面"（片头、每一幕、字幕、进度条、结尾、2D 卡通和 3D 运动场场景、配音脚本），一道题只需要新写一个数据文件。

## 安装（只需一次）

1. 安装 Node.js 18 或以上：https://nodejs.org
2. 在本文件夹打开终端，运行：

   ```
   npm install
   ```

3. 配音（可选）：把 `.env.example` 复制为 `.env`，填入阿里云百炼的 API Key 和业务空间 ID。`.env` 只留在本机，不要发给别人。

## 目录结构

```
src/
  core/        公共模板：片头、每一步、结尾、字幕、进度条、主题色、总结卡片
  styles/      画风：cartoon/（2D 卡通）、three/（3D 运动场和角色）
  topics/
    math/      数学题：每道题一个数据文件，加上本类专用的场景组件
    computer/  编程教学示例
    index.ts   登记所有视频
scripts/
  tts/         配音脚本和音色登记
  tools/       帧号查看、风格样张
assets/        原始素材（复刻用的录音、配音文字稿）
public/        渲染用素材：audio/（自动生成的配音）、bgm/（背景音）
out/           出片结果：math/、checks/（检查截图）
```

## 自带的示例

| id | 内容 |
|---|---|
| `race-track-3d` | 3D 版：小猪和小河马的 200 米赛跑（跑道起跑线问题） |
| `race-track` | 2D 卡通版：同一道题 |
| `math-ring-width` | 圆环宽度问题（横屏） |
| `python-list-comprehension` | 编程教学示例 |
| `math-summary` | 5 秒学习总结卡片 |

示例没有附带配音文件。没有配音时，画面按旁白字数自动估算时长，字幕照常显示。

## 常用命令

```
npm run dev                                                  # 打开 Studio 预览
npx tsc                                                      # 类型检查
npm run frames -- race-track-3d                              # 查看每一幕的起止帧
npx remotion still race-track-3d out/checks/rt-540.png --frame=540   # 截一帧检查
npm run tts -- race-track-3d --voice anhuan                  # 生成配音（需要 .env）
npx remotion render race-track-3d out/math/race-track-3d.mp4 # 出片
npm run style-frames -- <id>                                 # 同一道题不同风格的样张对比图
```

## 做一道新题

1. 在 `src/topics/math/` 新建 `<题目id>.ts`，参考 `race-track-3d.ts` 写标题、每一幕的旁白和场景。
2. 在 `src/topics/index.ts` 里登记。
3. 现有场景不合适时，在 `src/topics/math/` 里新增场景组件，并在 `src/core/types.ts` 里加对应的类型。
4. 截图检查 → 生成配音 → 出片。

完整的制作规范见上一级目录的 `SKILL.md`，项目规则见 `.kiro/steering/tutorial-video.md`。

## 音色

在 `scripts/tts/voices.ts` 里登记。可以用百炼系统音色（anhuan、fengyue、lingxin 等），也可以把一段录音放到 `assets/voices/` 做声音复刻（只复刻本人或已获得本人同意的声音）。

## 说明

- 所有 `remotion` 和 `@remotion/*` 包的版本必须完全一致。
- 3D 画面需要 WebGL，`remotion.config.ts` 已设置 `angle` 渲染器。
- 角色均为原创（小兔、小熊、猫头鹰、小猪、小河马、长颈鹿），不要替换成已有动画片里的角色。
