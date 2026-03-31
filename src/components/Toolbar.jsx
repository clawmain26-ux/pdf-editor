import React from 'react';

const tools = [
  { id: 'select', icon: '↖', label: 'Select' },
  { id: 'highlight', icon: '▋', label: 'Highlight' },
  { id: 'text', icon: 'T', label: 'Text' },
  { id: 'draw', icon: '✏', label: 'Draw' },
];

export default function Toolbar({
  activeTool, onToolChange,
  onOpenFile, onMerge, onSplit, onDownload,
  currentPage, totalPages, onPageChange,
  zoom, onZoomChange, onFitToWidth,
  hasPDF, textOptions, onTextOptionsChange,
}) {
  const handleZoomStep = (delta) => {
    onZoomChange(Math.max(30, Math.min(300, zoom + delta)));
  };

  return (
    <div style={styles.bar}>
      {/* File actions */}
      <div style={styles.group}>
        <label style={styles.btn} title="Open PDF (supports multiple for merge)">
          <input type="file" accept="application/pdf" multiple onChange={onOpenFile} />
          📂 Open
        </label>
        {hasPDF && (
          <>
            <label style={styles.btn} title="Append another PDF">
              <input type="file" accept="application/pdf" onChange={onMerge} />
              🔗 Merge
            </label>
            <button style={styles.btn} onClick={onSplit}>✂ Split</button>
          </>
        )}
      </div>

      {/* Tools */}
      {hasPDF && (
        <div style={styles.group}>
          {tools.map((t) => (
            <button
              key={t.id}
              style={{ ...styles.toolBtn, ...(activeTool === t.id ? styles.active : {}) }}
              onClick={() => onToolChange(t.id)}
              title={t.label}
            >
              <span style={styles.toolIcon}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Text options — shown only when text tool is active */}
      {hasPDF && activeTool === 'text' && (
        <div style={styles.group}>
          <select
            value={textOptions.fontSize}
            onChange={(e) => onTextOptionsChange({ ...textOptions, fontSize: Number(e.target.value) })}
            style={styles.select}
            title="Font size"
          >
            {[10, 12, 14, 16, 18, 22, 28, 36, 48].map((s) => (
              <option key={s} value={s}>{s}px</option>
            ))}
          </select>
          <label style={{ ...styles.colorLabel }} title="Text color">
            <input
              type="color"
              value={textOptions.color}
              onChange={(e) => onTextOptionsChange({ ...textOptions, color: e.target.value })}
              style={styles.colorInput}
            />
            <span style={{ ...styles.colorSwatch, background: textOptions.color }} />
          </label>
        </div>
      )}

      {/* Right: pagination + zoom + save */}
      {hasPDF && (
        <div style={styles.group}>
          <button style={styles.iconBtn} onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} title="Previous page">‹</button>
          <span style={styles.pageInfo}>{currentPage} / {totalPages}</span>
          <button style={styles.iconBtn} onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} title="Next page">›</button>

          <div style={styles.divider} />

          <button style={styles.iconBtn} onClick={() => handleZoomStep(-10)} title="Zoom out">−</button>
          <span style={styles.zoomDisplay}>{zoom}%</span>
          <button style={styles.iconBtn} onClick={() => handleZoomStep(10)} title="Zoom in">+</button>
          <button style={styles.fitBtn} onClick={onFitToWidth} title="Fit to window width">Fit</button>

          <div style={styles.divider} />

          <button style={styles.saveBtn} onClick={onDownload}>⬇ Save PDF</button>
        </div>
      )}
    </div>
  );
}

const styles = {
  bar: {
    display: 'flex',
    alignItems: 'center',
    background: '#323639',
    borderBottom: '1px solid #1a1a1a',
    padding: '8px 14px',
    gap: 10,
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  group: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '6px 12px',
    background: '#484c50',
    color: '#d0d0d0',
    borderRadius: 7,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'background 0.15s',
    border: '1px solid #5a5e62',
    whiteSpace: 'nowrap',
  },
  toolBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '6px 12px',
    background: '#484c50',
    color: '#d0d0d0',
    borderRadius: 7,
    fontSize: 13,
    cursor: 'pointer',
    border: '1px solid #5a5e62',
    transition: 'all 0.15s',
  },
  active: {
    background: '#6c63ff',
    color: '#fff',
    border: '1px solid #8878ff',
  },
  toolIcon: {
    fontSize: 15,
    lineHeight: 1,
  },
  iconBtn: {
    background: '#484c50',
    color: '#d0d0d0',
    borderRadius: 6,
    width: 28,
    height: 28,
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #5a5e62',
    cursor: 'pointer',
  },
  pageInfo: {
    fontSize: 13,
    color: '#7080a0',
    minWidth: 54,
    textAlign: 'center',
    userSelect: 'none',
  },
  zoomDisplay: {
    fontSize: 13,
    color: '#7080a0',
    minWidth: 42,
    textAlign: 'center',
    userSelect: 'none',
  },
  fitBtn: {
    padding: '4px 10px',
    background: '#484c50',
    color: '#8888cc',
    borderRadius: 6,
    fontSize: 12,
    border: '1px solid #5a5e62',
    cursor: 'pointer',
    fontWeight: 600,
    letterSpacing: 0.5,
  },
  saveBtn: {
    padding: '6px 14px',
    background: '#5a52e0',
    color: '#fff',
    borderRadius: 7,
    fontSize: 13,
    cursor: 'pointer',
    border: '1px solid #7a72ff',
    fontWeight: 500,
  },
  divider: {
    width: 1,
    height: 22,
    background: '#5a5e62',
    margin: '0 2px',
  },
  select: {
    background: '#484c50',
    color: '#d0d0d0',
    border: '1px solid #5a5e62',
    borderRadius: 6,
    padding: '5px 6px',
    fontSize: 13,
    cursor: 'pointer',
  },
  colorLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    position: 'relative',
    width: 28,
    height: 28,
  },
  colorInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
    cursor: 'pointer',
    border: 'none',
    padding: 0,
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 6,
    border: '2px solid #5a5e62',
    pointerEvents: 'none',
    flexShrink: 0,
  },
};
