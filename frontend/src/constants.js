export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
export const STATUSES = ['Open', 'Investigating', 'Monitoring', 'Resolved'];
export const PUBLIC_ROLES = ['Developer', 'SRE', 'DevOps Engineer', 'Team Lead'];
export const SERVICE_ENVIRONMENTS = ['Development', 'Staging', 'Production'];
export const ACTION_ITEM_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const ACTION_ITEM_PRIORITIES = ['High', 'Medium', 'Low'];

export const SEVERITY_COLORS = {
  Critical: { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  High: { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
  Medium: { bg: '#fefce8', text: '#a16207', border: '#fde68a' },
  Low: { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
};

export const STATUS_COLORS = {
  Open: { bg: '#f8fafc', text: '#475569', border: '#cbd5e1' },
  Investigating: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  Monitoring: { bg: '#f5f3ff', text: '#6d28d9', border: '#ddd6fe' },
  Resolved: { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
};

export const PRIORITY_COLORS = {
  High: { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  Medium: { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
  Low: { bg: '#f8fafc', text: '#475569', border: '#cbd5e1' },
};
