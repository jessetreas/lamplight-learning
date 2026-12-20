// Science course, K to 5th: one topic a week for 36 weeks.
import { Course, Grade } from '../core/types';
import { topicWeek } from './topicKit';
import { Week, yearCourse } from './year';
import { K_SCI, G1_SCI, G2_SCI } from './scienceK2';
import { G3_SCI, G4_SCI, G5_SCI } from './science35';

const TOPICS = [K_SCI, G1_SCI, G2_SCI, G3_SCI, G4_SCI, G5_SCI];
export const SCIENCE_WEEKS: Record<Grade, Week[]> = Object.fromEntries(
  TOPICS.map((ts, g) => [g, ts.map(t => topicWeek(t, 'science', g >= 3))]),
) as Record<Grade, Week[]>;
export const scienceCourse = (g: Grade): Course => yearCourse('science', g, 'Science', `sc${g}`, SCIENCE_WEEKS[g]);
