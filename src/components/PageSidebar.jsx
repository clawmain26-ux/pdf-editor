import React, { useEffect, useRef } from 'react';

function PageThumb({ pdfDoc, pageNum, isActive, onClick }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    pdfDoc.getPage(pageNum).then((page) => {
      if (cancelled) return;
      const viewport = page.getViewport({ scale: 0.2 });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      page.render({ canvasContext: ctx, viewport });
    });
    return () => { cancelled = true; };
  }, [pdfDoc, pageNum]);

  return (
    <div
      onClick={() => onClick(pageNum)}
      style={{
        ...styles.thumb,
        ...(isActive ? styles.thumbActive : {}),
      }}
      title={`Page ${pageNum}`}
    >
      <canvas ref={canvasRef} style={styles.thumbCanvas} />
      <span style={styles.thumbLabel}>{pageNum}</span>
    </div>
  );
}

export default function PageSidebar({ pdfDoc, currentPage, totalPages, onPageChange }) {
  if (!pdfDoc) return null;
  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>Pages</div>
      <div style={styles.list}>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <PageThumb
            key={p}
            pdfDoc={pdfDoc}
            pageNum={p}
            isActive={p === currentPage}
            onClick={onPageChange}
          />
        ))}
      </div>
    </div>
  );
}

const styles = {
  sidebar: {
    width: 132,
    background: '#3a3d40',
    borderRight: '1px solid #2a2a2a',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    overflow: 'hidden',
  },
  header: {
    padding: '10px 12px',
    fontSize: 11,
    fontWeight: 600,
    color: '#aaa',
    textTransform: 'uppercase',
    letterSpacing: 1,
    borderBottom: '1px solid #2a2a2a',
  },
  list: {
    overflowY: 'auto',
    flex: 1,
    padding: 8,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  thumb: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: 6,
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'border 0.15s',
  },
  thumbActive: {
    border: '2px solid #0073e6',
    background: 'rgba(0,115,230,0.15)',
  },
  thumbCanvas: {
    width: '100%',
    borderRadius: 2,
    display: 'block',
    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
  },
  thumbLabel: {
    fontSize: 11,
    color: '#999',
  },
};
