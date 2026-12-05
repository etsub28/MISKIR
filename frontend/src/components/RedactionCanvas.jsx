import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { formatBytes, sha256Hex } from '../utils/hash.js';

function normalizeRect(start, end) {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const w = Math.abs(end.x - start.x);
  const h = Math.abs(end.y - start.y);
  return { x, y, w, h };
}

export default function RedactionCanvas({ incidentId, onSaved }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const originalUrlRef = useRef('');
  const redactedUrlRef = useRef('');

  const [file, setFile] = useState(null);
  const [originalUrl, setOriginalUrl] = useState('');
  const [originalHash, setOriginalHash] = useState('');
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });

  const [history, setHistory] = useState([[]]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [draftRect, setDraftRect] = useState(null);
  const dragStartRef = useRef(null);

  const [redactedUrl, setRedactedUrl] = useState('');
  const [redactedHash, setRedactedHash] = useState('');
  const [redactedSize, setRedactedSize] = useState(0);
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const rects = history[historyIdx] || [];
  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

  useEffect(() => {
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
      if (redactedUrlRef.current) URL.revokeObjectURL(redactedUrlRef.current);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imgSize.width || !imgSize.height) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#000000';
    for (const r of rects) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    if (draftRect && draftRect.w > 1 && draftRect.h > 1) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(draftRect.x, draftRect.y, draftRect.w, draftRect.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(draftRect.x, draftRect.y, draftRect.w, draftRect.h);
    }
  }, [imgSize, rects, draftRect]);

  async function handleFileSelect(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;

    setErrorMsg('');
    setStatusMsg('');

    if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
    if (redactedUrlRef.current) URL.revokeObjectURL(redactedUrlRef.current);

    const nextUrl = URL.createObjectURL(picked);
    originalUrlRef.current = nextUrl;
    redactedUrlRef.current = '';

    setFile(picked);
    setOriginalUrl(nextUrl);
    setRedactedUrl('');
    setRedactedHash('');
    setRedactedSize(0);
    setHistory([[]]);
    setHistoryIdx(0);
    setDraftRect(null);

    try {
      const digest = await sha256Hex(picked);
      setOriginalHash(digest);
    } catch {
      setErrorMsg('Could not compute SHA-256 fingerprint for this file.');
    }
  }

  function handleImageLoad(e) {
    const img = e.currentTarget;
    imgRef.current = img;
    setImgSize({ width: img.naturalWidth, height: img.naturalHeight });
  }

  function getCanvasPoint(e) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const box = canvas.getBoundingClientRect();
    const scaleX = canvas.width / box.width;
    const scaleY = canvas.height / box.height;
    return {
      x: Math.max(0, Math.min(canvas.width, (e.clientX - box.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (e.clientY - box.top) * scaleY)),
    };
  }

  function handlePointerDown(e) {
    if (!imgSize.width) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    dragStartRef.current = pt;
    setDraftRect({ x: pt.x, y: pt.y, w: 0, h: 0 });
  }

  function handlePointerMove(e) {
    if (!dragStartRef.current) return;
    const pt = getCanvasPoint(e);
    setDraftRect(normalizeRect(dragStartRef.current, pt));
  }

  function commitDrag(e) {
    if (!dragStartRef.current) return;
    const pt = getCanvasPoint(e);
    const finalRect = normalizeRect(dragStartRef.current, pt);
    dragStartRef.current = null;
    setDraftRect(null);

    if (finalRect.w < 4 || finalRect.h < 4) return;

    const nextRects = [...rects, finalRect];
    const nextHistory = history.slice(0, historyIdx + 1);
    nextHistory.push(nextRects);
    setHistory(nextHistory);
    setHistoryIdx(nextHistory.length - 1);
  }

  function handleUndo() {
    if (canUndo) setHistoryIdx((i) => i - 1);
  }

  function handleRedo() {
    if (canRedo) setHistoryIdx((i) => i + 1);
  }

  async function handleExportRedacted() {
    if (!imgRef.current || !imgSize.width || !imgSize.height) return;
    setErrorMsg('');
    setStatusMsg('');

    const offscreen = document.createElement('canvas');
    offscreen.width = imgSize.width;
    offscreen.height = imgSize.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(imgRef.current, 0, 0, offscreen.width, offscreen.height);
    ctx.fillStyle = '#000000';
    for (const r of rects) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    const blob = await new Promise((resolve) =>
      offscreen.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) {
      setErrorMsg('Could not export redacted image copy.');
      return;
    }

    if (redactedUrlRef.current) URL.revokeObjectURL(redactedUrlRef.current);
    const nextRedactedUrl = URL.createObjectURL(blob);
    redactedUrlRef.current = nextRedactedUrl;

    const digest = await sha256Hex(blob);
    setRedactedUrl(nextRedactedUrl);
    setRedactedHash(digest);
    setRedactedSize(blob.size);
    setStatusMsg('Separate redacted copy prepared locally in your browser.');
  }

  async function handleSaveMetadata() {
    if (!file || !originalHash) {
      setErrorMsg('Select an image file first.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const res = await api.post('/api/evidence', {
        incident_id: incidentId,
        file_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        byte_size: file.size,
        sha256_original: originalHash,
        sha256_redacted: redactedHash || null,
        has_redacted_copy: Boolean(redactedHash),
        redaction_count: rects.length,
        notes: notes.trim(),
      });
      setStatusMsg('Metadata and file integrity fingerprint saved (image stayed in browser).');
      if (onSaved) onSaved(res.evidence);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save evidence metadata');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-label="Local evidence redaction and fingerprint tool"
      className="space-y-4 rounded-lg border border-[#E5DDD0] bg-white p-6"
    >
      <div>
        <h2 className="font-serif text-xl font-bold text-[#1C1917]">
          Add Local Evidence &amp; Redact
        </h2>
        <p className="mt-1 text-xs text-[#6E675F]">
          Your image stays in your browser and is never uploaded. Draw solid black boxes over names,
          faces, phone numbers, or other sensitive details before exporting a separate redacted copy.
        </p>
      </div>

      <div>
        <label
          htmlFor="evidence-file-input"
          className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D]"
        >
          Choose Screenshot or Image
        </label>
        <input
          id="evidence-file-input"
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="sr-only"
        />
        {file ? (
          <p className="mt-2 text-xs text-[#5C554E]">
            Selected: <strong className="text-[#1C1917]">{file.name}</strong> ({formatBytes(file.size)})
          </p>
        ) : null}
      </div>

      {originalUrl ? (
        <>
          <img
            src={originalUrl}
            alt="Original local evidence preview source"
            onLoad={handleImageLoad}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              className="min-h-11 rounded-md border border-[#D8CFC0] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F4EFE6] disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              className="min-h-11 rounded-md border border-[#D8CFC0] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F4EFE6] disabled:opacity-40"
            >
              Redo
            </button>
            <button
              type="button"
              onClick={handleExportRedacted}
              className="min-h-11 rounded-md border border-[#73223A] bg-[#F3E6EA] px-4 py-2 text-xs font-semibold text-[#73223A] hover:bg-[#EAD4DB]"
            >
              Export Separate Redacted Copy ({rects.length} boxes)
            </button>
          </div>

          <div className="overflow-x-auto rounded-md border border-[#E5DDD0] bg-[#F4EFE6] p-2">
            <canvas
              ref={canvasRef}
              width={imgSize.width || 1}
              height={imgSize.height || 1}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={commitDrag}
              onPointerCancel={commitDrag}
              style={{ touchAction: 'none' }}
              aria-label="Redaction canvas — drag with mouse or finger to draw solid black rectangles"
              className="max-h-[420px] w-full cursor-crosshair object-contain"
            />
          </div>

          {redactedUrl ? (
            <div className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-[#1C1917]">
                  Redacted PNG ready ({formatBytes(redactedSize)})
                </span>
                <a
                  href={redactedUrl}
                  download={`redacted-${file?.name?.replace(/\.[^.]+$/, '') || 'evidence'}.png`}
                  className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] bg-white px-3 py-2 font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
                >
                  Download Redacted Copy
                </a>
              </div>
            </div>
          ) : null}

          <div className="space-y-2 rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-4 text-xs text-[#5C554E]">
            <div>
              <span className="font-semibold text-[#1C1917]">
                File integrity fingerprint (original):
              </span>
              <code className="mt-0.5 block break-all font-mono text-[11px] text-[#3C3732]">
                {originalHash || 'Computing...'}
              </code>
            </div>

            {redactedHash ? (
              <div>
                <span className="font-semibold text-[#1C1917]">
                  File integrity fingerprint (redacted copy):
                </span>
                <code className="mt-0.5 block break-all font-mono text-[11px] text-[#3C3732]">
                  {redactedHash}
                </code>
              </div>
            ) : null}

            <p className="border-t border-[#E5DDD0] pt-2 text-[11px] leading-relaxed text-[#6E675F]">
              <strong>What a file integrity fingerprint does and doesn&apos;t prove:</strong> This
              SHA-256 fingerprint lets you check later whether the exact file bytes changed since
              this fingerprint was recorded. It does not prove who created the image, when an event
              occurred, or that the content is authentic.
            </p>
          </div>

          <div>
            <label htmlFor="evidence-notes" className="block text-sm font-medium text-[#1C1917]">
              Notes about this file (optional)
            </label>
            <input
              id="evidence-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Screenshot of message thread before account was deleted"
              className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917]"
            />
          </div>

          {statusMsg ? (
            <p
              role="status"
              className="rounded-md border border-[#C3D9C8] bg-[#E4ECE6] px-3 py-2 text-sm text-[#2F5A3D]"
            >
              {statusMsg}
            </p>
          ) : null}

          {errorMsg ? (
            <p
              role="alert"
              className="rounded-md border border-[#E2B4BE] bg-[#F3E6EA] px-3 py-2 text-sm text-[#73223A]"
            >
              {errorMsg}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleSaveMetadata}
            disabled={saving || !originalHash}
            className="min-h-11 w-full rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D] disabled:opacity-60 sm:w-auto"
          >
            {saving ? 'Saving...' : 'Save Metadata & Fingerprints'}
          </button>
        </>
      ) : null}
    </section>
  );
}
