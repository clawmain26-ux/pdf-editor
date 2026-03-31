import React, { useState } from 'react';

export default function SplitModal({ totalPages, onConfirm, onClose }) {
  const [splitAfter, setSplitAfter] = useState(1);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3 style={styles.title}>Split PDF</h3>
        <p style={styles.desc}>
          Split into two PDFs: pages 1–{splitAfter} and pages {splitAfter + 1}–{totalPages}.
        </p>
        <label style={styles.label}>
          Split after page:
          <input
            type="number"
            min={1}
            max={totalPages - 1}
            value={splitAfter}
            onChange={(e) => setSplitAfter(Number(e.target.value))}
            style={styles.input}
          />
        </label>
        <div style={styles.range}>
          <input
            type="range"
            min={1}
            max={totalPages - 1}
            value={splitAfter}
            onChange={(e) => setSplitAfter(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>
        <div style={styles.actions}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={styles.confirmBtn} onClick={() => onConfirm(splitAfter)}>
            Split & Download
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  modal: {
    background: '#16213e',
    border: '1px solid #2a2a4a',
    borderRadius: 12,
    padding: 28,
    width: 360,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  title: {
    fontSize: 18,
    color: '#e0e0ff',
    fontWeight: 600,
  },
  desc: {
    fontSize: 14,
    color: '#aaa',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 14,
    color: '#ccc',
  },
  input: {
    background: '#0f0f1a',
    border: '1px solid #2a2a4a',
    color: '#e0e0ff',
    borderRadius: 6,
    padding: '6px 10px',
    fontSize: 14,
    width: 80,
  },
  range: {
    padding: '0 4px',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  cancelBtn: {
    padding: '8px 16px',
    background: '#1e2a4a',
    color: '#aaa',
    borderRadius: 6,
    fontSize: 13,
  },
  confirmBtn: {
    padding: '8px 16px',
    background: '#6c63ff',
    color: '#fff',
    borderRadius: 6,
    fontSize: 13,
  },
};
