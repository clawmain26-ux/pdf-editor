import { useState, useEffect, useCallback, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import Toolbar from './components/Toolbar';
import PDFViewer from './components/PDFViewer';
import PageSidebar from './components/PageSidebar';
import SplitModal from './components/SplitModal';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).href;

export default function App() {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pdfPage, setPdfPage] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [activeTool, setActiveTool] = useState('select');
  const [annotations, setAnnotations] = useState({});
  const [showSplit, setShowSplit] = useState(false);
  const [textOptions, setTextOptions] = useState({ fontSize: 18, color: '#1a1a1a' });
  const containerRef = useRef(null);
  const fittedRef = useRef(false); // only auto-fit once per document load

  useEffect(() => {
    if (!pdfDoc) return;
    pdfDoc.getPage(currentPage).then(setPdfPage);
  }, [pdfDoc, currentPage]);

  // Auto fit-to-width when first page of a new document is ready
  useEffect(() => {
    if (!pdfPage || fittedRef.current || !containerRef.current) return;
    fitToWidth(pdfPage);
    fittedRef.current = true;
  }, [pdfPage]);

  const fitToWidth = useCallback((page = pdfPage) => {
    if (!page || !containerRef.current) return;
    const vp = page.getViewport({ scale: 1 });
    const containerW = containerRef.current.clientWidth - 80; // 40px padding each side
    const fitted = Math.floor((containerW / vp.width) * 100);
    setZoom(Math.max(30, Math.min(300, fitted)));
  }, [pdfPage]);

  const loadPdfBytes = useCallback(async (bytes) => {
    fittedRef.current = false;
    const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
    const doc = await loadingTask.promise;
    setPdfDoc(doc);
    setPdfBytes(bytes);
    setTotalPages(doc.numPages);
    setCurrentPage(1);
    setAnnotations({});
  }, []);

  const handleOpenFile = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    e.target.value = '';
    if (files.length === 1) {
      await loadPdfBytes(new Uint8Array(await files[0].arrayBuffer()));
    } else {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const src = await PDFDocument.load(await file.arrayBuffer());
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      await loadPdfBytes(new Uint8Array(await merged.save()));
    }
  };

  const handleMerge = async (e) => {
    const file = e.target.files[0];
    if (!file || !pdfBytes) return;
    e.target.value = '';
    const base = await PDFDocument.load(pdfBytes);
    const toMerge = await PDFDocument.load(await file.arrayBuffer());
    const pages = await base.copyPages(toMerge, toMerge.getPageIndices());
    pages.forEach((p) => base.addPage(p));
    await loadPdfBytes(new Uint8Array(await base.save()));
  };

  const handleSplit = async (splitAfter) => {
    setShowSplit(false);
    if (!pdfBytes) return;
    const src = await PDFDocument.load(pdfBytes);
    const total = src.getPageCount();

    const part1 = await PDFDocument.create();
    const p1 = await part1.copyPages(src, Array.from({ length: splitAfter }, (_, i) => i));
    p1.forEach((p) => part1.addPage(p));

    const part2 = await PDFDocument.create();
    const p2 = await part2.copyPages(src, Array.from({ length: total - splitAfter }, (_, i) => i + splitAfter));
    p2.forEach((p) => part2.addPage(p));

    downloadBytes(await part1.save(), 'split-part1.pdf');
    downloadBytes(await part2.save(), 'split-part2.pdf');
  };

  const handleDownload = async () => {
    if (!pdfBytes) return;
    downloadBytes(pdfBytes, 'edited.pdf');
  };

  const downloadBytes = (bytes, filename) => {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: filename }).click();
    URL.revokeObjectURL(url);
  };

  const handlePageChange = (p) => {
    if (p < 1 || p > totalPages) return;
    setCurrentPage(p);
  };

  return (
    <div style={styles.app}>
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        onOpenFile={handleOpenFile}
        onMerge={handleMerge}
        onSplit={() => totalPages > 1 && setShowSplit(true)}
        onDownload={handleDownload}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitToWidth={() => fitToWidth()}
        hasPDF={!!pdfDoc}
        textOptions={textOptions}
        onTextOptionsChange={setTextOptions}
      />

      <div style={styles.body}>
        <PageSidebar
          pdfDoc={pdfDoc}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />

        <div ref={containerRef} data-pdf-scroll style={styles.canvas}>
          {pdfPage ? (
            <PDFViewer
              key={currentPage}
              pdfPage={pdfPage}
              zoom={zoom}
              activeTool={activeTool}
              annotations={annotations[currentPage] || null}
              onAnnotationsChange={(json) =>
                setAnnotations((prev) => ({ ...prev, [currentPage]: json }))
              }
              textOptions={textOptions}
            />
          ) : (
            <DropZone onOpenFile={handleOpenFile} />
          )}
        </div>
      </div>

      {showSplit && (
        <SplitModal
          totalPages={totalPages}
          onConfirm={handleSplit}
          onClose={() => setShowSplit(false)}
        />
      )}
    </div>
  );
}

function DropZone({ onOpenFile }) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file || file.type !== 'application/pdf') return;
    const dt = new DataTransfer();
    dt.items.add(file);
    onOpenFile({ target: { files: dt.files, value: '' } });
  };

  return (
    <div
      style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneDrag : {}) }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div style={{ fontSize: 72 }}>📄</div>
      <p style={{ fontSize: 22, color: '#c0c0e0', fontWeight: 600 }}>Drop a PDF here</p>
      <p style={{ fontSize: 14, color: '#555', marginTop: 4 }}>or use the Open button above</p>
    </div>
  );
}

const styles = {
  app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  canvas: {
    flex: 1,
    overflow: 'auto',
    background: '#525659',
  },
  dropzone: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    flex: 1, gap: 10, border: '2px dashed rgba(255,255,255,0.25)', margin: 40,
    borderRadius: 12, transition: 'all 0.2s', background: 'rgba(0,0,0,0.1)',
  },
  dropzoneDrag: { borderColor: '#fff', background: 'rgba(255,255,255,0.08)' },
};
