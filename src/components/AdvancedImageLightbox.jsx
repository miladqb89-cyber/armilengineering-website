import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import useDialogFocus from './useDialogFocus';
import './PortfolioDialogs.css';
export default function AdvancedImageLightbox({ open, images = [], currentIndex = 0, onClose, onPrev, onNext, title = 'Project image' }) {
  const root = useRef(null), stage = useRef(null), image = useRef(null);
  const pointers = useRef(new Map()), gesture = useRef(null);
  const [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 });
  const zoomRef = useRef(1), panRef = useRef(pan), id = useId();
  const active = open && images.length > 0;
  const clampPan = (value, scale) => {
    const x = Math.max(0, ((image.current?.offsetWidth || 0) * scale - (stage.current?.clientWidth || 0)) / 2);
    const y = Math.max(0, ((image.current?.offsetHeight || 0) * scale - (stage.current?.clientHeight || 0)) / 2);
    return { x: Math.max(-x, Math.min(x, value.x)), y: Math.max(-y, Math.min(y, value.y)) };
  };
  const move = value => { const bounded = clampPan(value, zoomRef.current); panRef.current = bounded; setPan(bounded); };
  const changeZoom = value => { const scale = Math.max(1, Math.min(5, value)); zoomRef.current = scale; setZoom(scale); const bounded = clampPan(panRef.current, scale); panRef.current = bounded; setPan(bounded); };
  const reset = () => { zoomRef.current = 1; panRef.current = { x: 0, y: 0 }; setZoom(1); setPan({ x: 0, y: 0 }); };
  useDialogFocus(root, active, onClose);
  useEffect(() => { reset(); pointers.current.clear(); gesture.current = null; }, [open, currentIndex]);
  useEffect(() => {
    if (!active || !stage.current) return;
    const node = stage.current;
    const wheel = event => { event.preventDefault(); changeZoom(zoomRef.current + (event.deltaY < 0 ? .2 : -.2)); };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [active]);
  if (!active) return null;
  const multiple = images.length > 1;
  const distance = values => Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
  return createPortal(<div className="pf-lightbox" ref={root} role="dialog" aria-modal="true" aria-labelledby={id} aria-describedby={id + '-help'} tabIndex={-1}
    onKeyDown={event => {
      if (event.key === '+' || event.key === '=') { event.preventDefault(); changeZoom(zoomRef.current + .25); }
      if (event.key === '-') { event.preventDefault(); changeZoom(zoomRef.current - .25); }
      if (event.key === '0' || event.key === 'Home') { event.preventDefault(); reset(); }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        if (zoomRef.current > 1) move({ x: panRef.current.x + (event.key === 'ArrowLeft' ? 50 : event.key === 'ArrowRight' ? -50 : 0), y: panRef.current.y + (event.key === 'ArrowUp' ? 50 : event.key === 'ArrowDown' ? -50 : 0) });
        else if (multiple && event.key === 'ArrowLeft') onPrev?.();
        else if (multiple && event.key === 'ArrowRight') onNext?.();
      }
      if (multiple && ['PageUp','PageDown'].includes(event.key)) { event.preventDefault(); event.key === 'PageUp' ? onPrev?.() : onNext?.(); }
    }}>
    <div className="pf-dialog-header"><div><span className="pf-dialog-kicker">ArMiL / Original project image</span><h2 id={id}>{title}</h2></div><button type="button" onClick={onClose} aria-label="Close image viewer"><X size={22} /></button></div>
    <div className="pf-image-stage" ref={stage} tabIndex={0} aria-label="Image. Drag to pan when zoomed. Pinch or use the zoom controls." style={{ cursor: zoom > 1 ? 'grab' : 'default' }}
      onPointerDown={event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const values = [...pointers.current.values()];
        gesture.current = values.length === 2 ? { distance: distance(values), zoom: zoomRef.current } : { x: event.clientX, y: event.clientY, pan: { ...panRef.current }, swipeX: event.clientX };
      }}
      onPointerMove={event => {
        if (!pointers.current.has(event.pointerId) || !gesture.current) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const values = [...pointers.current.values()], start = gesture.current;
        if (values.length === 2 && start.distance) changeZoom(start.zoom * distance(values) / Math.max(1, start.distance));
        else if (values.length === 1 && start.pan && zoomRef.current > 1) move({ x: start.pan.x + event.clientX - start.x, y: start.pan.y + event.clientY - start.y });
      }}
      onPointerUp={event => {
        const start = gesture.current;
        if (multiple && zoomRef.current === 1 && start?.swipeX !== undefined && Math.abs(event.clientX - start.swipeX) > 70) event.clientX < start.swipeX ? onNext?.() : onPrev?.();
        pointers.current.delete(event.pointerId); gesture.current = null;
      }} onPointerCancel={() => { pointers.current.clear(); gesture.current = null; }}>
      <img ref={image} src={images[currentIndex]} alt={title + ' — original engineering project image'} draggable={false} style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }} />
    </div>
    <div className="pf-image-toolbar" aria-label="Image controls">
      {multiple && <button type="button" onClick={onPrev} aria-label="Previous project image"><ChevronLeft size={18} /></button>}
      <button type="button" onClick={() => changeZoom(zoom - .25)} disabled={zoom <= 1} aria-label="Zoom out image"><ZoomOut size={18} /></button>
      <output aria-live="polite" aria-label="Image zoom">{Math.round(zoom * 100)}%</output>
      <button type="button" onClick={() => changeZoom(zoom + .25)} disabled={zoom >= 5} aria-label="Zoom in image"><ZoomIn size={18} /></button>
      <button type="button" onClick={reset} aria-label="Reset image zoom"><RotateCcw size={18} /></button>
      {multiple && <><span aria-live="polite">{currentIndex + 1} / {images.length}</span><button type="button" onClick={onNext} aria-label="Next project image"><ChevronRight size={18} /></button></>}
    </div>
    <p id={id + '-help'} className="pf-dialog-help">Scroll, pinch or use + / − to zoom. Drag or use arrow keys to pan when zoomed. 0 resets. Escape closes.{multiple ? ' At 100%, swipe or use left/right arrows to change images.' : ''}</p>
  </div>, document.body);
}
