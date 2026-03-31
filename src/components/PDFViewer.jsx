import React, { useEffect, useRef } from 'react';
import { Canvas, Image, IText, Rect, PencilBrush } from 'fabric';

export default function PDFViewer({
  pdfPage, zoom, activeTool, annotations, onAnnotationsChange, textOptions,
}) {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const renderTaskRef = useRef(null);

  // ─── Init Fabric once per page mount ─────────────────────────────────────
  useEffect(() => {
    if (!canvasRef.current) return;

    const fc = new Canvas(canvasRef.current, { selection: true });
    fabricRef.current = fc;

    const onChange = () => onAnnotationsChange(fc.toJSON());
    fc.on('object:added', onChange);
    fc.on('object:modified', onChange);
    fc.on('object:removed', onChange);

    const handleKey = (e) => {
      const active = fc.getActiveObjects();
      if ((e.key === 'Delete' || e.key === 'Backspace') && !isEditingText(fc) && active.length) {
        active.forEach((obj) => fc.remove(obj));
        fc.discardActiveObject();
        fc.renderAll();
      }
      if (e.key === 'Escape') { fc.discardActiveObject(); fc.renderAll(); }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      fc.dispose();
      fabricRef.current = null;
    };
  }, []);

  // ─── Render PDF page ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!pdfPage || !fabricRef.current) return;

    const fc = fabricRef.current;
    const scale = zoom / 100;
    const viewport = pdfPage.getViewport({ scale });

    if (renderTaskRef.current) renderTaskRef.current.cancel();

    const offscreen = document.createElement('canvas');
    offscreen.width = viewport.width;
    offscreen.height = viewport.height;

    const task = pdfPage.render({ canvasContext: offscreen.getContext('2d'), viewport });
    renderTaskRef.current = task;

    task.promise
      .then(async () => {
        if (!fabricRef.current) return;
        fc.setDimensions({ width: viewport.width, height: viewport.height });
        const img = await Image.fromURL(offscreen.toDataURL());
        fc.backgroundImage = img;
        if (annotations?.objects?.length > 0) await fc.loadFromJSON(annotations);
        fc.renderAll();
      })
      .catch((err) => { if (err?.name !== 'RenderingCancelledException') console.error(err); });
  }, [pdfPage, zoom]);

  // ─── Tool mode ───────────────────────────────────────────────────────────
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;

    fc.isDrawingMode = activeTool === 'draw';
    fc.selection = activeTool === 'select';

    if (activeTool === 'draw') {
      const brush = new PencilBrush(fc);
      brush.color = '#e74c3c';
      brush.width = 3;
      fc.freeDrawingBrush = brush;
    }

    const onDown = (opt) => {
      if (activeTool === 'text' && !opt.target) {
        const p = fc.getScenePoint(opt.e);
        const t = new IText('', {
          left: p.x, top: p.y,
          fontSize: textOptions.fontSize, fill: textOptions.color,
          fontFamily: 'Arial, sans-serif', padding: 6,
        });
        fc.add(t); fc.setActiveObject(t); t.enterEditing();
      }
      if (activeTool === 'highlight' && !opt.target) {
        const p = fc.getScenePoint(opt.e);
        fc.add(new Rect({
          left: p.x, top: p.y, width: 180, height: 24,
          fill: 'rgba(255,235,59,0.4)', stroke: 'rgba(250,200,0,0.7)',
          strokeWidth: 1, rx: 2, ry: 2,
        }));
      }
    };
    fc.on('mouse:down', onDown);
    return () => fc.off('mouse:down', onDown);
  }, [activeTool, textOptions]);

  const hintText = {
    text: 'Click to add text  •  Double-click to edit  •  Delete key removes',
    highlight: 'Click to place highlight  •  Drag to resize  •  Delete removes',
    draw: 'Draw freely  •  Switch to Select to move or delete drawings',
  }[activeTool];

  return (
    /*
     * Layout strategy:
     *   - `page` has min-width: fit-content so it EXPANDS to the canvas size
     *     when the PDF is wider than the viewport (preventing left-side clipping).
     *   - When the PDF is narrower than the viewport, align-items:center centers it.
     *   - The scroll container (in App.jsx) is plain overflow:auto — no flex,
     *     so block children flow normally and overflow only to the right.
     */
    <div style={s.page}>
      <div style={s.shadow}>
        <canvas ref={canvasRef} style={{ display: 'block' }} />
      </div>
      {hintText && <p style={s.hint}>{hintText}</p>}
    </div>
  );
}

function isEditingText(fc) {
  const o = fc.getActiveObject();
  return o && o.type === 'i-text' && o.isEditing;
}

const s = {
  page: {
    /* expand horizontally to fit the canvas when it's large */
    minWidth: 'fit-content',
    minHeight: '100%',
    boxSizing: 'border-box',
    padding: '36px 40px 60px',
    /* center the canvas when it's smaller than the viewport */
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  shadow: {
    /* inline-block so it shrink-wraps Fabric's canvas-container */
    display: 'inline-block',
    lineHeight: 0,
    boxShadow: '0 2px 16px rgba(0,0,0,0.5), 0 8px 32px rgba(0,0,0,0.4)',
    flexShrink: 0,
  },
  hint: {
    margin: 0,
    fontSize: 12,
    color: '#ddd',
    background: 'rgba(0,0,0,0.35)',
    borderRadius: 6,
    padding: '5px 14px',
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
};
