export type Priority = 'High' | 'Medium' | 'Low';
export type Status = 'Todo' | 'In Progress' | 'Done';

export interface Task {
  id: string;
  title: string;
  revenue: number;
  timeTaken: number;
  priority: Priority;
  status: Status;
  notes?: string;
  createdAt: string; // ISO date string
  completedAt?: string; // ISO date string if Done
}

export type TaskPayload = Omit<Task, 'id' | 'createdAt' | 'completedAt'>;

export interface DerivedTask extends Task {
  roi: number | null; 
  priorityWeight: 1 | 2 | 3;
}

export interface Metrics {
  totalRevenue: number;
  totalTimeTaken: number;
  timeEfficiencyPct: number; 
  revenuePerHour: number;
  averageROI: number; 
  performanceGrade: 'Excellent' | 'Good' | 'Needs Improvement';
}


