import { useRef, useState } from 'react';

export default function FileDropZone({ file, onFile, accept = 'video/*,.mp4' }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const handleFiles = (files) => {
    const f = files?.[0];
    if (f) onFile(f);
  };

  return (
    <div
      className={`drop-zone ${drag ? 'dragover' : ''} ${file ? 'has-file' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      {file ? (
        <>
          <strong>{file.name}</strong>
          <br />
          <span>{(file.size / (1024 * 1024)).toFixed(2)} MB — click to change</span>
        </>
      ) : (
        <>
          Drop your camera export here or click to browse
          <br />
          <span style={{ fontSize: '0.8125rem' }}>MP4 preferred (other formats converted if FFmpeg installed)</span>
        </>
      )}
    </div>
  );
}
