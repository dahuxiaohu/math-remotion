# Remotion 制作流程（能运行代码时）

## 环境

- Node.js 18 以上。
- 新建项目：`npx create-video@latest`，选空白模板；或者用已有的 Remotion 项目。
- 所有 `remotion` 和 `@remotion/*` 包版本必须完全一致。
- 3D 风格需要：`npm i @remotion/three@<同版本> three @react-three/fiber`，并在 `remotion.config.ts` 里加 `Config.setChromiumOpenGlRenderer('angle')`（Windows 上更稳定）。

## 推荐结构：数据驱动

把"内容"和"画面"分开，换一道题只改数据文件：

```
src/
  core/                公共模板：片头、每幕、结尾、字幕、进度条、主题色
    types.ts           TutorialData 类型
    timing.ts          按旁白/音频长度计算每幕时长
    sentences.ts       切句（字幕和配音共用同一个函数）
  styles/              画风：cartoon/（2D 卡通角色）、three/（3D 运动场和角色）
  topics/
    math/              数学题：每道题一个数据文件，加上本类专用的场景组件
      <题目id>.ts       标题、每幕旁白、场景类型
    index.ts           登记所有题目，每道题注册成一个 Composition
scripts/
  tts/tts.ts           配音：按句生成、按内容哈希缓存，改哪句只重做哪句
  tts/voices.ts        音色登记
  tools/step-frames.ts 打印每一幕的起止帧，方便挑帧截图
public/audio/<id>/     配音文件和 manifest.json（每句的文件和时长）
out/math/              出片结果；out/checks/ 放检查截图
```

数据文件示例：

```ts
export const raceTrack3d: TutorialData = {
  id: 'race-track-3d',
  title: '小猪和小河马的\n200 米赛跑',
  tag: '数学小课堂 · 圆形跑道问题',
  orientation: 'portrait',
  style: '3d',
  ttsInstruction: '像体育比赛现场解说员一样，激情、有爆发力；讲算式时放慢。',
  steps: [
    {title: '同一起跑线？', narration: '……', visual: {type: 'race3d', scene: 'unfair'}},
    // ……
  ],
  outroTitle: '本期学习总结',
  outroPoints: ['200 米只跑一个半圆弯道', '……'],
  outroText: '小口诀：直道一样长，只比弯道差！',
};
```

## 动画规则

- 所有动画必须由 `useCurrentFrame()` 驱动（`interpolate`、`spring`），不能用 CSS 动画、`setTimeout`、`Math.random()`，否则渲染结果和预览不一致。需要随机就用固定种子的随机数。
- 动画按"第几句旁白开始"触发：`at(i) = cues[i].startFrame`。这样换了配音，画面会自动对齐。
- 文字层（标签、气泡、字幕）放在画面最上层；3D 场景里的文字用"世界坐标投影到屏幕"的方式定位，避免被模型挡住。
- 竖屏版式：顶部 100~280px 放幕次和标题，底部留 300px 给平台按钮，字幕放在底部往上 300px 处，主画面在中间。

## 3D 风格要点（这次效果好的做法）

- 角色用球、胶囊、圆柱拼成，材质用 `meshPhysicalMaterial`（clearcoat 0.3~0.4，roughness 0.5），得到黏土玩具质感；眼睛加高光点，定时眨眼。
- 跑步：腿和手臂按 `sin(frame)` 前后摆，身体上下起伏，前倾一点。
- 场景：渐变天空球、雾、半球光 + 带阴影的平行光、草地、卡通树、看台和会跳的观众、彩旗。
- 镜头：片头从高空俯冲；讲概念时俯视；跑动时跟拍；结尾升高或环绕。机位之间用缓动插值切换。
- 竖屏俯视跑道时，从终点一侧往弯道方向看，让跑道竖着放进画面。
- 会挡住角色的物体（如终点拱门）在俯视镜头里调透明或隐藏。

## 配音

- 每句单独合成，文件名用"模型 + 音色 + 朗读风格 + 文本"的哈希，改了哪句只重做哪句。
- 生成后读取每句时长写进 manifest，模板按时长排布每一幕。
- API Key 放在 `.env`，不要写进代码、日志或回复里。
- 阿里云百炼可用复刻音色或系统音色；系统音色必须搭配它所属的模型。账号没开通的模型会返回 403，要提示用户去控制台开通或换音色。
- 用户要一段配音试听时，先合成 2~3 句样音给用户选。

## 常用命令

```
npx tsc                                              # 类型检查
npm run frames -- <id>                               # 每幕起止帧
npx remotion still <id> out/checks/<id>-<帧>.png --frame=<帧>   # 截图检查（每次用新文件名，避免看到旧图）
npm run tts -- <id> --voice <音色>                    # 生成配音
npx remotion render <id> out/math/<id>.mp4           # 出片
npx remotion ffprobe out/math/<id>.mp4               # 检查时长、分辨率、音轨
npm run dev                                          # 打开 Studio 预览
```

3D 出片较慢，用后台进程运行并定时查看进度。
