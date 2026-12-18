import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {StepTimeline} from '../timing';
import {BulletList} from '../components/BulletList';
import {CodeBlock} from '../components/CodeBlock';
import {Formula} from '../components/Formula';
import {LanDiagram} from '../../topics/computer/LanDiagram';
import {ProgressBar} from '../components/ProgressBar';
import {RingDiagram} from '../../topics/math/RingDiagram';
import {RaceCartoon} from '../../topics/math/RaceCartoon';
import {Race3D} from '../../topics/math/Race3D';
import {SceneFade} from '../components/SceneFade';
import {Subtitle} from '../components/Subtitle';
import {theme} from '../theme';
import type {TutorialStep} from '../types';

/**
 * 布局：左侧放要点和算式，右侧放代码或示意图。
 * 只有一侧有内容时，这一侧占满整行。
 */
export const StepScene: React.FC<{
  step: TutorialStep;
  index: number;
  total: number;
  timeline: StepTimeline;
  /** 动画片风格：普通步骤的内容下面垫一块深色底板，白字在森林背景上才看得清 */
  cartoon?: boolean;
}> = ({step, index, total, timeline, cartoon}) => {
  const {durationInFrames, cues} = timeline;
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const headerIn = spring({frame, fps, config: {damping: 200}});

  const hasBullets = Boolean(step.bullets?.length);
  const hasFormula = Boolean(step.formula?.length);
  const hasLeft = hasBullets || hasFormula;
  const hasRight = Boolean(step.code || step.visual);
  const leftFlex = !hasRight ? 1 : step.visual ? '0 0 50%' : '0 0 36%';
  const portrait = height > width;

  const visualNode =
    step.visual?.type === 'ring' ? (
      <RingDiagram visual={step.visual} cues={cues} />
    ) : step.visual?.type === 'lan' ? (
      <LanDiagram visual={step.visual} cues={cues} />
    ) : null;

  const cartoonPanel = cartoon ? (
    <AbsoluteFill
      style={{
        top: portrait ? 70 : 50,
        bottom: portrait ? 430 : 160,
        left: portrait ? 36 : 60,
        right: portrait ? 36 : 60,
        width: 'auto',
        height: 'auto',
        borderRadius: 40,
        backgroundColor: 'rgba(15, 23, 42, 0.84)',
        border: `5px solid ${theme.cartoon.ink}`,
        opacity: headerIn,
      }}
    />
  ) : null;

  const audioNodes = cues.map((cue, i) =>
    cue.audioFile ? (
      <Sequence key={i} from={cue.startFrame} layout="none">
        <Audio src={staticFile(cue.audioFile)} />
      </Sequence>
    ) : null,
  );

  // 动画片：整屏卡通画面（2D 或 3D），顶部一块标题牌
  if (step.visual?.type === 'race' || step.visual?.type === 'race3d') {
    return (
      <SceneFade durationInFrames={durationInFrames}>
        {step.visual.type === 'race' ? (
          <RaceCartoon visual={step.visual} cues={cues} />
        ) : (
          <Race3D visual={step.visual} cues={cues} />
        )}
        <AbsoluteFill style={{padding: '104px 60px 0', alignItems: 'flex-start'}}>
          <div
            style={{
              opacity: headerIn,
              transform: `translateY(${(1 - headerIn) * -40}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 12,
            }}
          >
            <div
              style={{
                background: theme.cartoon.ink,
                color: theme.cartoon.gold,
                fontSize: 30,
                fontWeight: 800,
                padding: '6px 22px',
                borderRadius: 999,
                letterSpacing: 2,
              }}
            >
              第 {index + 1} 幕 / 共 {total} 幕
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.94)',
                color: theme.cartoon.ink,
                border: `4px solid ${theme.cartoon.ink}`,
                boxShadow: '0 6px 0 rgba(0,0,0,0.18)',
                fontSize: 62,
                fontWeight: 900,
                padding: '10px 36px',
                borderRadius: 30,
              }}
            >
              {step.title}
            </div>
          </div>
        </AbsoluteFill>
        <ProgressBar index={index} total={total} durationInFrames={durationInFrames} />
        <Subtitle cues={cues} />
        {audioNodes}
      </SceneFade>
    );
  }

  // 竖屏：标题 → 示意图/代码 → 要点/算式，从上到下排列；底部给字幕和平台按钮留空
  if (portrait) {
    return (
      <SceneFade durationInFrames={durationInFrames}>
        {cartoonPanel}
        <AbsoluteFill style={{padding: '110px 70px 480px'}}>
          <div style={{opacity: headerIn, transform: `translateY(${(1 - headerIn) * 30}px)`}}>
            <div style={{color: theme.accent, fontSize: 34, fontWeight: 700, letterSpacing: 3}}>
              第 {index + 1} 步 / 共 {total} 步
            </div>
            <div style={{color: theme.text, fontSize: 76, fontWeight: 800, marginTop: 12, lineHeight: 1.2}}>
              {step.title}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 50,
              minHeight: 0,
            }}
          >
            {visualNode ? <div style={{display: 'flex', justifyContent: 'center'}}>{visualNode}</div> : null}
            {step.code ? <CodeBlock code={step.code} /> : null}
            {hasBullets ? <BulletList items={step.bullets!} large={!hasRight && !hasFormula} /> : null}
            {hasFormula ? <Formula lines={step.formula!} cues={cues} large={!hasRight} /> : null}
          </div>
        </AbsoluteFill>
        <ProgressBar index={index} total={total} durationInFrames={durationInFrames} />
        <Subtitle cues={cues} />
        {audioNodes}
      </SceneFade>
    );
  }

  return (
    <SceneFade durationInFrames={durationInFrames}>
      {cartoonPanel}
      <AbsoluteFill style={{padding: '90px 110px 200px'}}>
        <div style={{opacity: headerIn, transform: `translateY(${(1 - headerIn) * 30}px)`}}>
          <div style={{color: theme.accent, fontSize: 30, fontWeight: 700, letterSpacing: 3}}>
            步骤 {index + 1} / {total}
          </div>
          <div style={{color: theme.text, fontSize: 68, fontWeight: 800, marginTop: 10}}>
            {step.title}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 70,
            marginTop: 30,
            minHeight: 0,
          }}
        >
          {hasLeft ? (
            <div style={{flex: leftFlex, display: 'flex', flexDirection: 'column', gap: 44}}>
              {hasBullets ? <BulletList items={step.bullets!} large={!hasRight && !hasFormula} /> : null}
              {hasFormula ? <Formula lines={step.formula!} cues={cues} large={!hasRight} /> : null}
            </div>
          ) : null}
          {step.code ? (
            <div style={{flex: 1, minWidth: 0}}>
              <CodeBlock code={step.code} />
            </div>
          ) : null}
          {visualNode ? (
            <div style={{flex: 1, minWidth: 0, display: 'flex', justifyContent: 'center'}}>
              {visualNode}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>

      <ProgressBar index={index} total={total} durationInFrames={durationInFrames} />
      <Subtitle cues={cues} />
      {audioNodes}
    </SceneFade>
  );
};
