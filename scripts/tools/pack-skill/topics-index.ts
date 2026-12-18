import type {TutorialData} from '../core/types';
import {pythonListComprehension} from './computer/python-list-comprehension';
import {mathRingWidth} from './math/math-ring-width';
import {raceTrack} from './math/race-track';
import {raceTrack3d} from './math/race-track-3d';

// 新视频在这里登记后，会自动出现在 Remotion Studio 中
export const tutorials: TutorialData[] = [pythonListComprehension, mathRingWidth, raceTrack, raceTrack3d];
