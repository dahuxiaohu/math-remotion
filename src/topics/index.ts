import type {TutorialData} from '../core/types';
import {lanGame} from './computer/lan-game';
import {mathRingWidth} from './math/math-ring-width';
import {pythonListComprehension} from './computer/python-list-comprehension';
import {raceTrack} from './math/race-track';
import {raceTrack3d} from './math/race-track-3d';

// 新教程在这里登记后，会自动出现在 Remotion Studio 中
export const tutorials: TutorialData[] = [pythonListComprehension, mathRingWidth, lanGame, raceTrack, raceTrack3d];
