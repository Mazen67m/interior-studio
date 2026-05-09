"use client";

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Scene from '@/components/Scene';
import { useStore } from '@/store/useStore';
import { Menu, LayoutGrid, Square, Box, RefreshCcw } from 'lucide-react';

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const room = useStore(state => state.room);
  const autoRotate = useStore(state => state.autoRotate);
  const setAutoRotate = useStore(state => state.setAutoRotate);
  const setCameraView = useStore(state => state.setCameraView);
  const currentCameraView = useStore(state => state.cameraView);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>

      {/* Sidebar panel */}
      <div className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`} id="sidebar">
        <Sidebar />
      </div>

      {/* 3D Viewer */}
      <main style={{ flex: 1, position: 'relative', background: 'var(--bg)' }}>

        {/* Top-left: Toggle + Info */}
        <div style={{
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <button
            className="ctrl-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label="Toggle sidebar"
          >
            <Menu size={18} />
          </button>

          <div className="info-pill">
            <p className="info-pill-title">Studio Preview</p>
            <p className="info-pill-sub">{room.width.toFixed(1)} m × {room.depth.toFixed(1)} m</p>
          </div>
        </div>

        {/* 3D scene */}
        <Scene />

        {/* Bottom center: View controls */}
        <div style={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
        }}>
          <div className="toolbar-float">
            <button
              id="view-top"
              className={`ctrl-btn ${currentCameraView === 'top' ? 'active' : ''}`}
              title="Top View"
              aria-label="Top view"
              onClick={() => setCameraView('top')}
            >
              <LayoutGrid size={16} />
            </button>

            <button
              id="view-front"
              className={`ctrl-btn ${currentCameraView === 'front' ? 'active' : ''}`}
              title="Front View"
              aria-label="Front view"
              onClick={() => setCameraView('front')}
            >
              <Square size={16} />
            </button>

            <button
              id="view-perspective"
              className={`ctrl-btn ${currentCameraView === 'perspective' ? 'active' : ''}`}
              title="Perspective View"
              aria-label="Perspective view"
              onClick={() => setCameraView('perspective')}
            >
              <Box size={16} />
            </button>

            <div className="toolbar-divider" />

            <button
              id="toggle-rotate"
              className={`ctrl-btn ${autoRotate ? 'active' : ''}`}
              title={autoRotate ? 'Stop rotation' : 'Auto rotate'}
              aria-label="Toggle auto rotate"
              onClick={() => setAutoRotate(!autoRotate)}
            >
              <RefreshCcw size={16} className={autoRotate ? 'animate-spin-slow' : ''} />
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}
