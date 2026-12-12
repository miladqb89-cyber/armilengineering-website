import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, OrbitControls, useGLTF, Html } from '@react-three/drei';
function Stair({ rotation }) {
  const { scene } = useGLTF('./models/steel-model.glb');
  const copy = useMemo(() => scene.clone(true), [scene]);
  return <Bounds fit clip observe margin={1.2}><group rotation={[0, rotation, 0]}><primitive object={copy} /></group></Bounds>;
}
export default function HomepageModel() {
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  return <div className="hp-interactive-model">
    <div className="hp-model-canvas" role="img" aria-label="Interactive original Kite Stair steel model. Use the controls below for keyboard rotation and zoom.">
      <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [12, 8, 16], fov: 45, zoom }}><color attach="background" args={['#d5dee7']} /><ambientLight intensity={1.6} /><directionalLight position={[10,20,15]} intensity={2} /><directionalLight position={[-10,5,-10]} intensity={1} /><Suspense fallback={<Html center><span role="status">Loading model…</span></Html>}><Stair rotation={rotation} /></Suspense><OrbitControls makeDefault enablePan={false} /></Canvas>
    </div>
    <div className="hp-model-controls" aria-label="Model controls"><span>Drag to rotate · scroll or pinch to zoom</span><button type="button" onClick={() => setRotation(rotation - Math.PI / 8)}>Rotate left</button><button type="button" onClick={() => setRotation(rotation + Math.PI / 8)}>Rotate right</button><button type="button" onClick={() => setZoom(Math.min(2, zoom + .2))}>Zoom in</button><button type="button" onClick={() => setZoom(Math.max(.6, zoom - .2))}>Zoom out</button><button type="button" onClick={() => { setRotation(0); setZoom(1); }}>Reset view</button></div>
  </div>;
}
