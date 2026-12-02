// src/features/admin-overview/model/types.ts

/** Mirrors StudentReplicaDto from progress-service. A replica exists once a student attempted an exercise. */
export interface StudentReplica {
  studentId: number;
  xpTotal: number;
  level: number;
}

/** The part of CourseUnitDto from content-service this feature reads. */
export interface CourseUnit {
  id: number;
  title: string;
  hskLevel: number | null;
}