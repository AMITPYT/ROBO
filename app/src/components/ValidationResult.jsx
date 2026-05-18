export default function ValidationResult({ result }) {
  if (!result) return null;

  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <h3>
        Automated checks{' '}
        <span className={`badge ${result.automatedPass ? 'pass' : 'fail'}`}>
          {result.automatedPass ? 'Passed' : 'Failed'}
        </span>
      </h3>

      {result.meta && (
        <p className="mono" style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          {result.meta.width}×{result.meta.height} · {result.meta.fps} FPS ·{' '}
          {Math.round(result.meta.duration)}s · {result.meta.sizeMb} MB
        </p>
      )}

      {result.checks?.map((c) => (
        <div key={c.id} className="validation-row">
          <span>{c.label}</span>
          <span>
            <span className={`badge ${c.pass ? 'pass' : 'fail'}`}>
              {c.pass ? 'Pass' : 'Fail'}
            </span>
            {c.detail && (
              <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {c.detail}
              </span>
            )}
          </span>
        </div>
      ))}

      {result.manualChecks?.length > 0 && (
        <>
          <h4 style={{ marginTop: '1.25rem', fontSize: '0.875rem' }}>Manual checks (before SROT)</h4>
          <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {result.manualChecks.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
