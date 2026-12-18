import { useEffect, useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Server,
  AlertTriangle,
  FileText,
  CheckSquare,
  BarChart3,
  Play,
  Pause,
} from 'lucide-react';

const STEPS = [
  {
    title: '1. Register Your Services',
    subtitle: 'Map your engineering architecture',
    description:
      'Start in the Services tab by adding your Production, Staging, or Development services (e.g., Checkout API, Auth Service) with ownership and criticality.',
    icon: Server,
    color: '#2563eb',
    bg: '#eff6ff',
  },
  {
    title: '2. Track & Triage Incidents',
    subtitle: 'Fast, structured incident response',
    description:
      'Log incidents with severity, affected service, and assignee. Collaborate with your team using comments while OpsPulse records every status change in the activity timeline.',
    icon: AlertTriangle,
    color: '#dc2626',
    bg: '#fef2f2',
  },
  {
    title: '3. Generate Postmortems',
    subtitle: 'Incident Intelligence',
    description:
      'Once an incident is Resolved, click "Generate Postmortem" on its detail page. OpsPulse automatically builds a draft from the incident, comments, and timeline.',
    icon: FileText,
    color: '#0d9488',
    bg: '#f0fdfa',
  },
  {
    title: '4. Track Preventive Action Items',
    subtitle: 'Close the loop on reliability',
    description:
      'Create Action Items linked to incidents, assign owners, set due dates, and monitor overdue tasks so the same outage never happens twice.',
    icon: CheckSquare,
    color: '#7c3aed',
    bg: '#f5f3ff',
  },
  {
    title: '5. Measure Real Reliability',
    subtitle: 'Overview & Analytics',
    description:
      'View live Mean Time to Resolution (MTTR), incident trends over time, and recurring service patterns—all calculated directly from your MongoDB data.',
    icon: BarChart3,
    color: '#16a34a',
    bg: '#f0fdf4',
  },
];

export function WalkthroughModal({ onClose, autoPlayDefault = true }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(autoPlayDefault);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= STEPS.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const current = STEPS[stepIndex];
  const Icon = current.icon;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal walkthrough-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>How OpsPulse Works</h2>
            <p className="muted" style={{ margin: 0 }}>
              Step {stepIndex + 1} of {STEPS.length}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setAutoPlay((v) => !v)}
              title={autoPlay ? 'Pause story' : 'Auto-play story'}
            >
              {autoPlay ? <Pause size={13} /> : <Play size={13} />}
              {autoPlay ? 'Pause' : 'Play'}
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Close walkthrough">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="walkthrough-progress">
          {STEPS.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              className={`walkthrough-dot ${idx === stepIndex ? 'active' : idx < stepIndex ? 'done' : ''}`}
              onClick={() => {
                setAutoPlay(false);
                setStepIndex(idx);
              }}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        <div key={stepIndex} className="walkthrough-card">
          <div className="walkthrough-icon" style={{ background: current.bg, color: current.color }}>
            <Icon size={26} />
          </div>
          <h3>{current.title}</h3>
          <div className="walkthrough-subtitle">{current.subtitle}</div>
          <p className="walkthrough-desc">{current.description}</p>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between', marginTop: '1.25rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={stepIndex === 0}
            onClick={() => {
              setAutoPlay(false);
              setStepIndex((i) => i - 1);
            }}
          >
            <ChevronLeft size={14} /> Previous
          </button>

          {stepIndex < STEPS.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setAutoPlay(false);
                setStepIndex((i) => i + 1);
              }}
            >
              Next <ChevronRight size={14} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
              Get Started
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
