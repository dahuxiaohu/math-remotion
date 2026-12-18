import React from 'react';
import {Composition} from 'remotion';
import {Tutorial, calculateTutorialMetadata} from './core/Tutorial';
import {FPS, getTotalDurationInFrames} from './core/timing';
import {tutorials} from './topics';
import {StyleBoard, calculateStyleBoardMetadata} from './core/styleboard/StyleBoard';
import {SUMMARY_DURATION, SUMMARY_HEIGHT, SUMMARY_WIDTH} from './core/summary/SummaryCard';
import {LanGameSummary} from './topics/computer/LanGameSummary';
import {WorkbuddySummary} from './topics/workbuddy/WorkbuddySummary';

// 每个教程注册为一个 Composition，id 即渲染时使用的名字
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {tutorials.map((tutorial) => (
        <Composition
          key={tutorial.id}
          id={tutorial.id}
          component={Tutorial}
          width={tutorial.orientation === 'portrait' ? 1080 : 1920}
          height={tutorial.orientation === 'portrait' ? 1920 : 1080}
          fps={FPS}
          durationInFrames={getTotalDurationInFrames(tutorial, FPS)}
          defaultProps={{tutorial}}
          calculateMetadata={calculateTutorialMetadata}
        />
      ))}
      <Composition
        id="workbuddy-summary"
        component={WorkbuddySummary}
        width={SUMMARY_WIDTH}
        height={SUMMARY_HEIGHT}
        fps={FPS}
        durationInFrames={SUMMARY_DURATION}
      />
      <Composition
        id="lan-game-summary"
        component={LanGameSummary}
        width={SUMMARY_WIDTH}
        height={SUMMARY_HEIGHT}
        fps={FPS}
        durationInFrames={SUMMARY_DURATION}
      />
      {/* 风格样张对比图，由 npm run style-frames 传入截图 */}
      <Composition
        id="style-board"
        component={StyleBoard}
        width={1080}
        height={1080}
        fps={FPS}
        durationInFrames={1}
        defaultProps={{title: '示例', portrait: true, columns: []}}
        calculateMetadata={calculateStyleBoardMetadata}
      />
    </>
  );
};
