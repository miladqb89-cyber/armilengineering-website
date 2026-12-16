import { Component, Suspense, forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Html, OrbitControls, useGLTF, useProgress } from '@react-three/drei';
import { Box3, Sphere, Spherical, Vector3 } from 'three';
import useDialogFocus from './useDialogFocus';
import './PortfolioDialogs.css';

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="pv-fallback" role="alert"><strong>The 3D model could not be loaded.</strong><p>The original project image remains available. Check your connection and try again.</p><button type="button" onClick={this.props.retry}>Try loading model again</button></div> : this.props.children; }
}
function LoadingModel() {
  const { progress, total } = useProgress();
  const known = total > 0 && progress > 0 && progress < 100;
  return <Html center><div className="pv-loading" role="status">{known ? `Loading model assets: ${Math.round(progress)}%` : 'Preparing the original model…'}<progress aria-label="Model loading" {...(known ? { value: progress, max: 100 } : {})} /></div></Html>;
}
const directions = { Perspective: [1, .65, 1], Front: [0, 0, 1], Back: [0, 0, -1], Left: [-1, 0, 0], Right: [1, 0, 0], Top: [0, 1, .00001] };
const Scene = forwardRef(function Scene({ modelPath, autoRotate, reduced, onReady, onInteraction }, ref) {
  const { scene } = useGLTF(modelPath);
  // A scene-node clone preserves the cached asset's transforms and shares its
  // unmodified geometry/materials. Canvas disposes its renderer; shared cached
  // GLTF resources deliberately remain cached for homepage/portfolio reuse.
  const copy = useMemo(() => scene.clone(true), [scene]);
  const sphere = useMemo(() => new Box3().setFromObject(copy).getBoundingSphere(new Sphere()), [copy]);
  const radius = Math.max(sphere.radius, .001), center = sphere.center;
  const controls = useRef(null);
  const { camera, size, invalidate } = useThree();
  const fit = (direction, name = 'Perspective') => {
    const control = controls.current;
    if (!control) return;
    const vertical = camera.fov * Math.PI / 180;
    const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * Math.max(.1, size.width / size.height));
    const distance = radius / Math.sin(Math.min(vertical, horizontal) / 2) * 1.12;
    camera.up.set(...(name === 'Top' ? [0, 0, -1] : [0, 1, 0]));
    camera.position.copy(center).add(new Vector3(...direction).normalize().multiplyScalar(distance));
    camera.near = radius / 1000; camera.far = radius * 1000; camera.zoom = 1; camera.updateProjectionMatrix();
    control.target.copy(center); control.minDistance = radius * .1; control.maxDistance = radius * 50;
    control.update(); invalidate();
  };
  useEffect(() => { fit(directions.Perspective); onReady(); }, [copy, size.width, size.height]);
  useImperativeHandle(ref, () => ({
    view: name => fit(directions[name], name),
    fit: () => { const offset = camera.position.clone().sub(controls.current.target).normalize(); fit(offset.toArray(), Math.abs(camera.up.z) > .5 ? 'Top' : 'Perspective'); },
    zoom: factor => {
      const control = controls.current, offset = camera.position.clone().sub(control.target);
      offset.setLength(Math.max(control.minDistance, Math.min(control.maxDistance, offset.length() * factor)));
      camera.position.copy(control.target).add(offset); control.update(); invalidate();
    },
    rotate: (x, y = 0) => {
      const control = controls.current, spherical = new Spherical().setFromVector3(camera.position.clone().sub(control.target));
      spherical.theta += x; spherical.phi = Math.max(.01, Math.min(Math.PI - .01, spherical.phi + y));
      camera.up.set(0, 1, 0); camera.position.copy(control.target).add(new Vector3().setFromSpherical(spherical)); control.update(); invalidate();
    },
    pan: (x, y) => {
      const control = controls.current;
      const shift = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(x * radius * .15)
        .add(new Vector3(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(y * radius * .15));
      camera.position.add(shift); control.target.add(shift); control.update(); invalidate();
    },
  }));
  return <><ambientLight intensity={1.35} /><hemisphereLight args={['#ffffff', '#bac5d1', 1.2]} /><directionalLight position={[radius * 2, radius * 3, radius * 2]} intensity={2} /><directionalLight position={[-radius * 2, radius, -radius]} intensity={.8} /><primitive object={copy} dispose={null} /><OrbitControls ref={controls} makeDefault enablePan enableZoom enableRotate enableDamping={!reduced} dampingFactor={.12} autoRotate={autoRotate && !reduced} autoRotateSpeed={.65} onStart={onInteraction} /></>;
});

export default function AdvancedModelViewer({ modelPath = './models/steel-model.glb', title = 'Kite Stair' }) {
  const root = useRef(null), scene = useRef(null), canvasCleanup = useRef(null), nativeFullscreen = useRef(false);
  const [available, setAvailable] = useState(null), [lost, setLost] = useState(false), [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false), [expanded, setExpanded] = useState(false), [auto, setAuto] = useState(false), [reduced, setReduced] = useState(false);
  const [view, setView] = useState('Perspective'), [status, setStatus] = useState('Preparing model.');
  const id = useId();
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(preference.matches); if (preference.matches) setAuto(false); };
    update(); preference.addEventListener('change', update);
    const probe = document.createElement('canvas');
    let context;
    try { context = probe.getContext('webgl2'); setAvailable(Boolean(context)); } catch { setAvailable(false); }
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return () => { preference.removeEventListener('change', update); canvasCleanup.current?.(); };
  }, []);
  const exitFullscreen = () => { setExpanded(false); if (document.fullscreenElement === root.current) document.exitFullscreen?.().catch(() => {}); nativeFullscreen.current = false; };
  useDialogFocus(root, expanded, exitFullscreen);
  useEffect(() => {
    const change = () => { if (nativeFullscreen.current && document.fullscreenElement !== root.current) { nativeFullscreen.current = false; setExpanded(false); } };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  const retry = () => { useGLTF.clear(modelPath); setLost(false); setReady(false); setAttempt(value => value + 1); setStatus('Retrying model load.'); };
  const command = (action, label, ...args) => { if (!ready) return; scene.current?.[action](...args); setView(action === 'view' ? args[0] : 'Custom'); setStatus(label); };
  const onReady = () => { setReady(true); setStatus('Original model ready. Perspective camera.'); };
  return <div className={'pv-viewer' + (expanded ? ' pv-expanded' : '')} ref={root} role={expanded ? 'dialog' : 'region'} aria-modal={expanded ? 'true' : undefined} aria-label={title + ' interactive 3D viewer'} aria-describedby={id + '-help'} tabIndex={-1}>
    <div className="pv-topbar"><p><strong>{title} / Interactive 3D</strong>Original model · studio view</p><button type="button" onClick={() => {
      if (expanded) exitFullscreen();
      else { setExpanded(true); root.current?.requestFullscreen?.().then(() => { nativeFullscreen.current = true; }).catch(() => { nativeFullscreen.current = false; }); }
    }}>{expanded ? 'Exit full screen' : 'Enter full screen'}</button></div>
    {available === false || lost ? <div className="pv-fallback" role="alert"><strong>{lost ? 'The graphics connection was interrupted.' : 'Interactive 3D is unavailable in this browser.'}</strong><p>{lost ? 'Reload the viewer to restore the model.' : 'Use a browser with WebGL 2 enabled. The original project image and gallery remain available.'}</p>{lost && <button type="button" onClick={retry}>Reload 3D viewer</button>}</div> : available === null ? <div className="pv-loading" role="status">Checking graphics support…</div> : <ViewerBoundary key={attempt} retry={retry}>
      <div className="pv-stage" tabIndex={0} aria-label="3D model viewport. Arrow keys rotate; Shift and arrows pan; plus and minus zoom; 0 resets; F fits."
        onKeyDown={event => {
          if (!ready) return;
          const key = event.key;
          if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)) {
            event.preventDefault();
            if (event.shiftKey) command('pan', 'Model panned.', key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0, key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : 0);
            else command('rotate', 'Model rotated.', key === 'ArrowRight' ? .15 : key === 'ArrowLeft' ? -.15 : 0, key === 'ArrowUp' ? -.15 : key === 'ArrowDown' ? .15 : 0);
          }
          if (['+', '=', '-','0','f','F'].includes(key)) { event.preventDefault(); if (key === '0') command('view', 'Camera reset.', 'Perspective'); else if (key.toLowerCase() === 'f') command('fit', 'Complete model fitted.'); else command('zoom', key === '-' ? 'Zoomed out.' : 'Zoomed in.', key === '-' ? 1.2 : 1 / 1.2); }
        }}>
        <Canvas frameloop={auto && !reduced ? 'always' : 'demand'} dpr={[1, 1.5]} camera={{ position: [10, 6, 10], fov: 45 }} onCreated={({ gl }) => {
          const node = gl.domElement;
          const onLost = event => { event.preventDefault(); setAuto(false); setReady(false); setLost(true); };
          node.addEventListener('webglcontextlost', onLost, false);
          canvasCleanup.current?.(); canvasCleanup.current = () => node.removeEventListener('webglcontextlost', onLost, false);
        }}><color attach="background" args={['#eef1f5']} /><Suspense fallback={<LoadingModel />}><Scene ref={scene} modelPath={modelPath} autoRotate={auto} reduced={reduced} onReady={onReady} onInteraction={() => { setView('Custom'); setStatus('Camera moved with pointer controls.'); }} /></Suspense></Canvas>
      </div>
    </ViewerBoundary>}
    <div className="pv-controls" aria-label="3D camera controls">
      {Object.keys(directions).map(name => <button type="button" key={name} disabled={!ready} aria-pressed={view === name} onClick={() => command('view', name + ' view.', name)}>{name}</button>)}
      <button type="button" disabled={!ready} onClick={() => command('rotate', 'Rotated left.', -.2)}>Rotate left</button><button type="button" disabled={!ready} onClick={() => command('rotate', 'Rotated right.', .2)}>Rotate right</button>
      <button type="button" disabled={!ready} onClick={() => command('zoom', 'Zoomed in.', 1 / 1.2)}>Zoom in</button><button type="button" disabled={!ready} onClick={() => command('zoom', 'Zoomed out.', 1.2)}>Zoom out</button>
      <button type="button" disabled={!ready} onClick={() => command('pan', 'Panned left.', -1, 0)}>Pan left</button><button type="button" disabled={!ready} onClick={() => command('pan', 'Panned right.', 1, 0)}>Pan right</button><button type="button" disabled={!ready} onClick={() => command('pan', 'Panned up.', 0, 1)}>Pan up</button><button type="button" disabled={!ready} onClick={() => command('pan', 'Panned down.', 0, -1)}>Pan down</button>
      <button type="button" disabled={!ready} onClick={() => command('view', 'Camera reset.', 'Perspective')}>Reset camera</button><button type="button" disabled={!ready} onClick={() => command('fit', 'Complete model fitted.')}>Fit complete model</button>
      <button type="button" disabled={!ready || reduced} aria-pressed={auto} onClick={() => { setAuto(value => !value); setStatus(auto ? 'Auto rotation stopped.' : 'Auto rotation started.'); }}>Auto rotate {auto ? 'on' : 'off'}</button>
    </div>
    <p className="pv-status" role="status">{status}{reduced ? ' Reduced motion: auto rotation disabled.' : ''}</p>
    <p id={id + '-help'} className="pf-dialog-help">Mouse: drag to rotate, right-drag to pan, scroll to zoom. Touch: one finger rotates; two fingers pan or pinch to zoom. Keyboard: focus the model, use arrows to rotate, Shift + arrows to pan, + / − to zoom, 0 to reset and F to fit. Escape exits full screen.</p>
  </div>;
}
