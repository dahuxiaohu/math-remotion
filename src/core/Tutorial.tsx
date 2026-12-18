import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, Series, staticFile, useVideoConfig} from 'remotion';
import {OutroScene} from './scenes/OutroScene';
import {StepScene} from './scenes/StepScene';
import {TitleScene} from './scenes/TitleScene';
import {CartoonTitleScene} from '../styles/cartoon/CartoonTitleScene';
import {ForestBackground} from '../styles/cartoon/Forest';
import {Outro3DBackground, Title3DScene} from '../topics/math/Race3D';
import {SceneFade} from './components/SceneFade';
import {theme} from './theme';
import {FPS, OUTRO_SECONDS, TITLE_SECONDS, getTimelines, getTotalDurationInFrames} from './timing';
import type {AudioManifest, TutorialProps} from './types';

export const Tutorial: React.FC<TutorialProps> = ({tutorial, audio}) => {
  const {fps} = useVideoConfig();
  const titleFrames = Math.round(TITLE_SECONDS * fps);
  const outroFrames = Math.round(OUTRO_SECONDS * fps);
  const timelines = getTimelines(tutorial, audio, fps);
  const cartoon = tutorial.style === 'cartoon';
  const is3d = tutorial.style === '3d';

  return (
    <AbsoluteFill style={{background: theme.bgGradient, backgroundColor: theme.bg, fontFamily: theme.font}}>
      {cartoon ? <ForestBackground /> : null}
      <Series>
        <Series.Sequence durationInFrames={titleFrames}>
          {is3d ? (
            <SceneFade durationInFrames={titleFrames}>
              <Title3DScene tutorial={tutorial} />
            </SceneFade>
          ) : cartoon ? (
            <CartoonTitleScene tutorial={tutorial} durationInFrames={titleFrames} />
          ) : (
            <TitleScene tutorial={tutorial} durationInFrames={titleFrames} />
          )}
        </Series.Sequence>
        {tutorial.steps.map((step, i) => (
          <Series.Sequence
            key={i}
            durationInFrames={timelines[i].durationInFrames}
            style={{
              transformOrigin: '90% 50%'
            }}
          >
            <StepScene step={step} index={i} total={tutorial.steps.length} timeline={timelines[i]} cartoon={cartoon} />
          </Series.Sequence>
        ))}
        <Series.Sequence durationInFrames={outroFrames}>
          {/* 动画片风格：结尾页压暗背景，让白字看得清 */}
          {is3d ? <Outro3DBackground /> : null}
          {cartoon || is3d ? (
            <SceneFade durationInFrames={outroFrames * 2}>
              <AbsoluteFill style={{backgroundColor: 'rgba(15, 23, 42, 0.72)'}} />
            </SceneFade>
          ) : null}
          <OutroScene tutorial={tutorial} durationInFrames={outroFrames} />
        </Series.Sequence>
      </Series>
      {tutorial.bgm ? <Audio src={staticFile(tutorial.bgm.file)} volume={tutorial.bgm.volume} loop /> : null}
    </AbsoluteFill>
  );
};

/** 读取 public/audio/<id>/manifest.json；还没生成配音时返回 null */
const loadAudioManifest = async (
  tutorialId: string,
  signal: AbortSignal,
): Promise<AudioManifest | null> => {
  try {
    const res = await fetch(staticFile(`audio/${tutorialId}/manifest.json`), {
      signal,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const manifest = (await res.json()) as AudioManifest;
    return manifest.tutorialId === tutorialId ? manifest : null;
  } catch {
    return null;
  }
};

// 加载配音清单，并根据教程内容和配音长度计算视频总时长
export const calculateTutorialMetadata: CalculateMetadataFunction<TutorialProps> = async ({
  props,
  abortSignal,
}) => {
  const audio = await loadAudioManifest(props.tutorial.id, abortSignal);
  return {
    fps: FPS,
    durationInFrames: getTotalDurationInFrames(props.tutorial, FPS, audio),
    props: {...props, audio},
  };
};
