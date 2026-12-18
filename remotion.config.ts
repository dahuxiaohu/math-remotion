import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// 关闭 Webpack 缓存：遇到过改了组件代码但渲染结果仍是旧版的问题。
// 代价是每次打包多几秒。
Config.setCachingEnabled(false);
// 3D 画面（@remotion/three）需要 WebGL；angle 在 Windows 上用显卡渲染，更稳定
Config.setChromiumOpenGlRenderer('angle');
