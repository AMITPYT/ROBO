import { useEffect, useState } from 'react';
import { api } from '../api';

export default function GuidelinesPage() {
  const [specs, setSpecs] = useState(null);

  useEffect(() => {
    api.specs().then(setSpecs);
  }, []);

  return (
    <>
      <h2 className="page-title">Project Guidelines</h2>
      <p className="page-desc">Project ROBO — Real-world Observation of Behavior &amp; Operations (SoftAge / SROT)</p>

      <div className="card guidelines">
        <h3>What to record</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          First-person (egocentric) video of natural human activities in home, office, warehouse, workshop, or outdoor environments.
        </p>

        <h4>Technical specs</h4>
        <ul>
          <li>Format: MP4</li>
          <li>Resolution: minimum 720p (1080p or 4K preferred)</li>
          <li>Frame rate: 30 FPS or higher</li>
          <li>Camera: GoPro head mount or qualifying smart glasses — head-mounted wearable POV only</li>
        </ul>

        <h4>Recording DOs</h4>
        <ul>
          <li>Record naturally and continuously</li>
          <li>Keep stable POV; good lighting</li>
          <li>Show hands and objects you interact with</li>
          <li>Match the SROT task prompt and environment category</li>
          <li>Name file: ROBO_TID0000000.mp4 (your assigned Task ID)</li>
        </ul>

        <h4>Recording DON&apos;Ts</h4>
        <ul>
          <li>Handheld phone or shaky footage</li>
          <li>Tripod or fixed camera</li>
          <li>Staged or artificial movements</li>
          <li>Long idle periods</li>
          <li>Wrong environment for the assignment</li>
        </ul>

        <h4>SROT workflow</h4>
        <ol style={{ color: 'var(--text-muted)', paddingLeft: '1.25rem' }}>
          <li>Log in to SROT → select project ROBO</li>
          <li>Read instructions and note Task ID + prompt</li>
          <li>Record with wearable POV setup</li>
          <li>Prepare video in this app (backup, rename, validate)</li>
          <li>Upload MP4 to SROT; update submission log</li>
        </ol>
      </div>

      {specs && (
        <>
          <div className="card" style={{ marginTop: '1rem' }}>
            <h3>Acceptance conditions</h3>
            <ul>
              {specs.acceptanceConditions.map((c) => (
                <li key={c} style={{ color: 'var(--success)', marginBottom: '0.35rem' }}>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="card" style={{ marginTop: '1rem' }}>
            <h3>Rejection triggers</h3>
            <ul>
              {specs.rejectionCases.map((c) => (
                <li key={c} style={{ color: 'var(--danger)', marginBottom: '0.35rem' }}>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </>
  );
}
