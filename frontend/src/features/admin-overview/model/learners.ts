// src/features/admin-overview/model/learners.ts
import type { ManagedUser } from '@/features/admin-users';
import type { CountDatum } from '@/shared/components/charts/CountBarChart';
import type { StudentReplica } from './types';

export interface Learner {
  id: number;
  name: string;
  nickname: string | null;
  banned: boolean;
  xp: number;
  level: number;
}

export interface LearnerStats {
  learners: Learner[];
  studentCount: number;
  orphanCount: number;
  totalXp: number;
  medianXp: number;
  highestLevel: number;
}

/** The level is derived from XP (one level per 100 XP), so a level band is also an XP band. */
const MAX_SINGLE_LEVEL_BARS = 12;
const LEVELS_PER_BAND = 5;


export function buildLearnerStats(users: readonly ManagedUser[], replicas: readonly StudentReplica[]): LearnerStats {
  const students = new Map<number, ManagedUser>();
  for (const user of users) {
    if (user.role === 'STUDENT') {
      students.set(user.id, user);
    }
  }

  const learners = replicas
    .flatMap((replica): Learner[] => {
      const student = students.get(replica.studentId);
      if (!student) {
        return [];
      }
      return [
        {
          id: student.id,
          name: student.fullName,
          nickname: student.profile,
          banned: student.banned,
          xp: replica.xpTotal,
          level: replica.level,
        },
      ];
    })
    .sort((a, b) => b.xp - a.xp || a.id - b.id);

  return {
    learners,
    studentCount: students.size,
    orphanCount: replicas.length - learners.length,
    totalXp: learners.reduce((sum, learner) => sum + learner.xp, 0),
    medianXp: median(learners.map((learner) => learner.xp)),
    highestLevel: learners.reduce((highest, learner) => Math.max(highest, learner.level), 0),
  };
}

function median(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}


export function levelDistribution(learners: readonly Learner[]): CountDatum[] {
  if (learners.length === 0) {
    return [];
  }

  const highest = learners.reduce((max, learner) => Math.max(max, learner.level), 1);
  const bandSize = highest <= MAX_SINGLE_LEVEL_BARS ? 1 : LEVELS_PER_BAND;
  const counts = new Array<number>(Math.ceil(highest / bandSize)).fill(0);

  for (const learner of learners) {
    counts[Math.floor((learner.level - 1) / bandSize)] += 1;
  }

  return counts.map((value, index) => {
    const first = index * bandSize + 1;
    const last = first + bandSize - 1;
    return bandSize === 1
      ? { label: String(first), name: `Level ${first}`, value }
      : { label: `${first}–${last}`, name: `Levels ${first}–${last}`, value };
  });
}