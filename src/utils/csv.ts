import { Task } from '@/types';



const CSV_HEADERS = [
  'ID',
  'Title',
  'Revenue',
  'Time Taken (h)',
  'Priority',
  'Status',
  'Notes',
];

export function toCSV(tasks: ReadonlyArray<Task>): string {
  const rows = tasks.map(t => [
    t.id,
    t.title,
    t.revenue,
    t.timeTaken,
    t.priority,
    t.status,
    t.notes ?? '',
  ]);

  const csvLines = [
    CSV_HEADERS.join(','),
    ...rows.map(row => row.map(escapeCsv).join(',')),
  ];

  return csvLines.join('\n');
}


function escapeCsv(value: string | number): string {
  const str = String(value);

  
  const escaped = str.replace(/"/g, '""');

  
  if (/[",\n]/.test(escaped)) {
    return `"${escaped}"`;
  }

  return escaped;
}


export function downloadCSV(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
