import React from 'react';
import './Results.css';

const COMP_ICONS = {
  'Business Rule': '⚙',
  'Client Script': '💻',
  'UI Policy': '🎨',
  'Script Include': '📦',
  'Flow Designer': '🔀',
  'Workflow': '🔁',
  'ACL': '🔒',
  'Scheduled Job': '🕐',
  'REST Integration': '🔌',
  'Configuration': '🛠',
  'Custom App': '📱',
  'Notification': '🔔',
  'Report': '📊',
  'Service Portal': '🌐',
  'Widget': '🧩',
  'Other': '📋'
};

function Badge({ level }) {
  const cls = level === 'Low' ? 'badge-low' : level === 'High' ? 'badge-high' : 'badge-med';
  return <span className={`badge ${cls}`}>{level}</span>;
}

function PhaseBar({ label, hours, total }) {
  const pct = total > 0 ? Math.round((hours / total) * 100) : 0;
  return (
    <div className="phase-row">
      <div className="phase-meta">
        <span className="phase-label">{label}</span>
        <span className="phase-hours">{hours}h</span>
      </div>
      <div className="phase-track">
        <div className="phase-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Results({ data, onReset }) {
  const { summary, complexity, total_hours_min: minH, total_hours_max: maxH,
          recommended_approach, components = [], phases = {},
          risks = [], assumptions = [], notes } = data;

  const avgH = Math.round((minH + maxH) / 2);
  const minD = Math.ceil(minH / 8);
  const maxD = Math.ceil(maxH / 8);
  const pTotal = Object.values(phases).reduce((a, b) => a + b, 0) || 1;

  const phaseList = [
    ['Analysis & design', phases.analysis_design || 0],
    ['Development', phases.development || 0],
    ['Testing & QA', phases.testing_qa || 0],
    ['Docs & deployment', phases.documentation_deployment || 0]
  ];

  return (
    <section className="results">
      <div className="results-header">
        <h2>Estimation result</h2>
        <button className="reset-btn" onClick={onReset}>↩ New estimate</button>
      </div>

      <div className="hero-card">
        <div className="hero-hours">{minH}–{maxH} hours</div>
        <div className="hero-sub">{minD}–{maxD} working days · <Badge level={complexity} /> complexity</div>
        <p className="hero-summary">{summary}</p>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <div className="metric-label">Avg estimate</div>
          <div className="metric-val">{avgH}h</div>
        </div>
        <div className="metric">
          <div className="metric-label">Components</div>
          <div className="metric-val">{components.length}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Phases</div>
          <div className="metric-val">4</div>
        </div>
        <div className="metric">
          <div className="metric-label">Risks</div>
          <div className="metric-val">{risks.length}</div>
        </div>
      </div>

      <div className="section-card">
        <h3 className="section-heading">Recommended approach</h3>
        <p className="approach-text">{recommended_approach}</p>
      </div>

      <div className="section-card">
        <h3 className="section-heading">Phase breakdown</h3>
        {phaseList.map(([label, hours]) => (
          <PhaseBar key={label} label={label} hours={hours} total={pTotal} />
        ))}
      </div>

      <div className="section-card">
        <h3 className="section-heading">Components ({components.length})</h3>
        {components.map((c, i) => (
          <div className="comp-row" key={i}>
            <span className="comp-icon">{COMP_ICONS[c.type] || '📋'}</span>
            <div className="comp-body">
              <div className="comp-name">
                {c.name}
                <Badge level={c.complexity} />
              </div>
              <div className="comp-type">{c.type}</div>
              <div className="comp-desc">{c.description}</div>
            </div>
            <div className="comp-time">{c.hours_min}–{c.hours_max}h</div>
          </div>
        ))}
      </div>

      {risks.length > 0 && (
        <div className="section-card">
          <h3 className="section-heading">Risks</h3>
          {risks.map((r, i) => (
            <div key={i} className={`risk-row risk-${r.level.toLowerCase()}`}>
              <span className="risk-level">{r.level}</span>
              <span className="risk-desc">{r.description}</span>
            </div>
          ))}
        </div>
      )}

      {assumptions.length > 0 && (
        <div className="section-card">
          <h3 className="section-heading">Assumptions</h3>
          <ul className="assumptions-list">
            {assumptions.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      )}

      {notes && (
        <div className="section-card">
          <h3 className="section-heading">Notes & best practices</h3>
          <p className="notes-text">{notes}</p>
        </div>
      )}
    </section>
  );
}
