import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Container,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useMemo, useState } from 'react';

import MetricsBar from '@/components/MetricsBar';
import TaskTable from '@/components/TaskTable';
import UndoSnackbar from '@/components/UndoSnackbar';
import ChartsDashboard from '@/components/ChartsDashboard';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import ActivityLog, { ActivityItem } from '@/components/ActivityLog';

import { UserProvider, useUser } from '@/context/UserContext';
import { TasksProvider, useTasksContext } from '@/context/TasksContext';

import {
  computeAverageROI,
  computePerformanceGrade,
  computeRevenuePerHour,
  computeTimeEfficiency,
  computeTotalRevenue,
} from '@/utils/logic';

import { Task } from '@/types';

function AppContent() {
  const {
    loading,
    error,
    derivedSorted,
    addTask,
    updateTask,
    deleteTask,
    undoDelete,
    lastDeleted,
  } = useTasksContext();

  const { user } = useUser();

  const [q, setQ] = useState('');
  const [fStatus, setFStatus] = useState('All');
  const [fPriority, setFPriority] = useState('All');
  const [activity, setActivity] = useState<ActivityItem[]>([]);

  const createActivity = useCallback(
    (type: ActivityItem['type'], summary: string): ActivityItem => ({
      id: crypto.randomUUID(),
      ts: Date.now(),
      type,
      summary,
    }),
    []
  );

  const filtered = useMemo(() => {
    return derivedSorted.filter(t => {
      if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
      if (fStatus !== 'All' && t.status !== fStatus) return false;
      if (fPriority !== 'All' && t.priority !== fPriority) return false;
      return true;
    });
  }, [derivedSorted, q, fStatus, fPriority]);

  

  const handleAdd = useCallback(
    (payload: any) => {
      const taskPayload = {
        ...payload,
        createdAt: new Date().toISOString(),
      };
      addTask(taskPayload);
      setActivity(prev => [
        createActivity('add', `Added: ${payload.title}`),
        ...prev,
      ]);
    },
    [addTask, createActivity]
  );

  const handleUpdate = useCallback(
    (id: string, patch: Partial<Task>) => {
      updateTask(id, patch);
      setActivity(prev => [
        createActivity('update', `Updated task ${id}`),
        ...prev,
      ]);
    },
    [updateTask, createActivity]
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteTask(id);
      setActivity(prev => [
        createActivity('delete', `Deleted task ${id}`),
        ...prev,
      ]);
    },
    [deleteTask, createActivity]
  );

  const handleUndo = useCallback(() => {
    undoDelete();
    setActivity(prev => [
      createActivity('undo', 'Undo delete'),
      ...prev,
    ]);
  }, [undoDelete, createActivity]);

  const handleCloseUndo = () => {
    
  };

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack spacing={3}>
          
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h3" fontWeight={700}>
                TaskGlitch
              </Typography>
              <Typography color="text.secondary">
                Welcome back, {user.name.split(' ')[0]}.
              </Typography>
            </Box>
            <Avatar>{user.name.charAt(0)}</Avatar>
          </Stack>

          
          {loading && (
            <Stack alignItems="center" py={6}>
              <CircularProgress />
            </Stack>
          )}
          {error && <Alert severity="error">{error}</Alert>}

          
          {!loading && !error && (
            <MetricsBar
              metricsOverride={{
                totalRevenue: computeTotalRevenue(filtered),
                totalTimeTaken: filtered.reduce((s, t) => s + t.timeTaken, 0),
                timeEfficiencyPct: computeTimeEfficiency(filtered),
                revenuePerHour: computeRevenuePerHour(filtered),
                averageROI: computeAverageROI(filtered),
                performanceGrade: computePerformanceGrade(
                  computeAverageROI(filtered)
                ),
              }}
            />
          )}

          
          {!loading && !error && (
            <Stack direction="row" spacing={2}>
              <TextField
                placeholder="Search by title"
                value={q}
                onChange={e => setQ(e.target.value)}
                fullWidth
              />
              <Select value={fStatus} onChange={e => setFStatus(e.target.value)}>
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Todo">Todo</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Done">Done</MenuItem>
              </Select>
              <Select value={fPriority} onChange={e => setFPriority(e.target.value)}>
                <MenuItem value="All">All Priority</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
              </Select>
            </Stack>
          )}

          
          {!loading && !error && (
            <TaskTable
              tasks={filtered}
              onAdd={handleAdd}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          )}

          {!loading && !error && <ChartsDashboard tasks={filtered} />}
          {!loading && !error && <AnalyticsDashboard tasks={filtered} />}
          {!loading && !error && <ActivityLog items={activity} />}

          <UndoSnackbar
            open={!!lastDeleted}
            onUndo={handleUndo}
            onClose={handleCloseUndo}
          />
        </Stack>
      </Container>
    </Box>
  );
}

export default function App() {
  return (
    <UserProvider>
      <TasksProvider>
        <AppContent />
      </TasksProvider>
    </UserProvider>
  );
}
