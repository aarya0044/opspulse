import { SEVERITY_COLORS, STATUS_COLORS } from '../constants';

export function SeverityBadge({ severity }) {
  const style = SEVERITY_COLORS[severity] || SEVERITY_COLORS.Low;
  return (
    <span
      className="badge"
      style={{
        backgroundColor: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      <span className="badge-dot" />
      {severity}
    </span>
  );
}

export function StatusBadge({ status }) {
  const style = STATUS_COLORS[status] || STATUS_COLORS.Open;
  return (
    <span
      className="badge"
      style={{
        backgroundColor: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      <span className="badge-dot" />
      {status}
    </span>
  );
}
