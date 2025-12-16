export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  name: string;
  email: string;
  universityId?: string;
  role: UserRole;
  status: ApprovalStatus;
  department?: string;
  lastAttendance?: string;
  profileImage?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  timestamp: string;
  method: 'CAMERA' | 'FINGERPRINT';
  verified: boolean;
}