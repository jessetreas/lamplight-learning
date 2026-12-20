// Heritage course (history, geography, citizenship), K to 5th: one topic a week for 36 weeks.
import { Course, Grade } from '../core/types';
import { topicWeek } from './topicKit';
import { Week, yearCourse } from './year';
import { K_HIS, G1_HIS, G2_HIS } from './historyK2';
import { G3_HIS, G4_HIS, G5_HIS } from './history35';

const TOPICS = [K_HIS, G1_HIS, G2_HIS, G3_HIS, G4_HIS, G5_HIS];
export const HISTORY_WEEKS: Record<Grade, Week[]> = Object.fromEntries(
  TOPICS.map((ts, g) => [g, ts.map(t => topicWeek(t, 'history', g >= 3))]),
) as Record<Grade, Week[]>;
export const historyCourse = (g: Grade): Course => yearCourse('history', g, 'Heritage', `hi${g}`, HISTORY_WEEKS[g]);
