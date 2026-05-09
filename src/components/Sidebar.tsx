"use client";

import { useStore } from '@/store/useStore';
import { categories, furnitureItems, matColors } from '@/app/data';
import { supabase } from '@/lib/supabase';
import { useEffect, useRef, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import Dialog from '@/components/Dialog';

const CUSTOM_COLORS_KEY = 'interior_studio_custom_colors';

export default function Sidebar() {
  const store = useStore();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [customColors, setCustomColors] = useState<string[]>([]);
  const colorPickerRef = useRef<HTMLInputElement>(null);
  const [dialogConfig, setDialogConfig] = useState<any>({ isOpen: false, title: '', onConfirm: () => {} });
  const closeDialog = () => setDialogConfig((prev: any) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    // Load custom colors from localStorage on client mount to prevent hydration mismatch
    try {
      const stored = JSON.parse(localStorage.getItem(CUSTOM_COLORS_KEY) || '[]');
      if (Array.isArray(stored)) setCustomColors(stored);
    } catch {}

    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user || null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user || null));
    return () => subscription.unsubscribe();
  }, []);

  const addCustomColor = (hex: string) => {
    setCustomColors(prev => {
      const next = prev.includes(hex) ? prev : [hex, ...prev].slice(0, 10);
      localStorage.setItem(CUSTOM_COLORS_KEY, JSON.stringify(next));
      return next;
    });
    store.setColor(hex);
    if (store.selectedId === 'ROOM') {
      store.updateRoom({ wallColor: hex, wallMatType: store.currentMatType });
    } else if (store.selectedId === 'FLOOR') {
      store.updateRoom({ floorColor: hex, floorMatType: store.currentMatType });
    } else if (store.selectedId) {
      store.updateFurniture(store.selectedId, { matColor: hex, matType: store.currentMatType });
    }
  };

  const handleLogin = async () => {
    if (user) { await supabase.auth.signOut(); return; }
    const email = await new Promise<string | undefined>(res =>
      setDialogConfig({ isOpen: true, title: 'Sign In', message: 'Enter your email:', showInput: true, onConfirm: (v: string) => { closeDialog(); res(v); }, onClose: () => { closeDialog(); res(undefined); } })
    );
    if (!email) return;
    const password = await new Promise<string | undefined>(res =>
      setDialogConfig({ isOpen: true, title: 'Sign In', message: 'Enter your password:', showInput: true, onConfirm: (v: string) => { closeDialog(); res(v); }, onClose: () => { closeDialog(); res(undefined); } })
    );
    if (!password) return;
    setLoading(true);
    let { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error?.message.includes('Invalid login')) { const r = await supabase.auth.signUp({ email, password }); error = r.error; }
    setLoading(false);
    if (error) setDialogConfig({ isOpen: true, title: 'Error', message: error.message, onConfirm: closeDialog, onClose: closeDialog });
  };

  const handleSave = async () => {
    if (!user) return;
    const name = await new Promise<string | undefined>(res =>
      setDialogConfig({ isOpen: true, title: 'Save Project', message: 'Project name:', showInput: true, inputValue: store.currentProjectName !== 'Unsaved Project' ? store.currentProjectName : 'My 3D Room', onConfirm: (v: string) => { closeDialog(); res(v); }, onClose: () => { closeDialog(); res(undefined); } })
    );
    if (!name) return;
    setLoading(true);
    const payload = { user_id: user.id, name, scene_data: { room: store.room, items: store.placedItems } };
    const res = store.currentProjectId
      ? await supabase.from('projects').update(payload).eq('id', store.currentProjectId)
      : await supabase.from('projects').insert([payload]).select();
    setLoading(false);
    if (!res.error && res.data) { store.setCurrentProject(res.data[0].id, name); setDialogConfig({ isOpen: true, title: 'Saved!', message: 'Project saved.', onConfirm: closeDialog, onClose: closeDialog }); }
    else if (res.error) setDialogConfig({ isOpen: true, title: 'Error', message: res.error.message, onConfirm: closeDialog, onClose: closeDialog });
  };

  const handleLoad = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase.from('projects').select('id, name').eq('user_id', user.id);
    setLoading(false);
    if (!data?.length) { setDialogConfig({ isOpen: true, title: 'No Projects', message: 'No saved projects found.', onConfirm: closeDialog, onClose: closeDialog }); return; }
    let text = 'Select by number:\n'; data.forEach((p, i) => text += `${i+1}: ${p.name}\n`);
    const choice = await new Promise<string | undefined>(res =>
      setDialogConfig({ isOpen: true, title: 'Load Project', message: text, showInput: true, onConfirm: (v: string) => { closeDialog(); res(v); }, onClose: () => { closeDialog(); res(undefined); } })
    );
    if (!choice) return;
    const idx = parseInt(choice) - 1;
    if (data[idx]) { const { data: proj } = await supabase.from('projects').select('*').eq('id', data[idx].id).single(); if (proj?.scene_data) { store.loadProjectData(proj.scene_data.room, proj.scene_data.items || []); store.setCurrentProject(proj.id, proj.name); } }
  };

  const handleDelete = async () => {
    if (!user || !store.currentProjectId) return;
    const ok = await new Promise<boolean>(res => setDialogConfig({ isOpen: true, title: 'Delete Project', message: `Delete "${store.currentProjectName}"?`, confirmText: 'Delete', onConfirm: () => { closeDialog(); res(true); }, onClose: () => { closeDialog(); res(false); } }));
    if (!ok) return;
    setLoading(true); await supabase.from('projects').delete().eq('id', store.currentProjectId); setLoading(false); store.resetRoom();
  };

  const activeItem = store.selectedId ? store.placedItems.find((i: any) => i.id === store.selectedId) : null;
  let activeBaseW = 100;
  let activeBaseD = 100;
  if (activeItem) {
    const template = Object.values(furnitureItems).flat().find(t => t.typeId === activeItem.typeId);
    if (template) {
      activeBaseW = template.w || 100;
      activeBaseD = template.d || 100;
    }
  }

  const allSwatches = [...matColors[store.currentMatType] ?? [], ...customColors];
  const uniqueSwatches = [...new Map(allSwatches.map(c => [c.toLowerCase(), c])).values()];

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--card)' }}>

        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo"><LucideIcons.Box size={18} strokeWidth={2} /></div>
          <div>
            <p className="sidebar-title">Studio</p>
            <p className="sidebar-subtitle">Interior Design 3D</p>
          </div>
        </div>

        <div className="scroll-hidden" style={{ flex: 1 }}>

          {/* ── Account ── */}
          <div className="sidebar-section">
            <p className="section-label"><LucideIcons.User size={10} />Account &amp; Sync</p>
            {store.currentProjectId && (
              <div className="project-badge">
                <div className="project-badge-name">
                  <LucideIcons.Cloud size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:160 }}>{store.currentProjectName}</span>
                </div>
                <button className="project-badge-close" onClick={() => store.resetRoom()}><LucideIcons.X size={13} /></button>
              </div>
            )}
            <div className="btn-stack">
              <button className={`btn ${user ? 'btn-ghost' : 'btn-primary'}`} onClick={handleLogin}>
                {user ? <><LucideIcons.LogOut size={14}/>{loading ? 'Signing out…' : 'Sign Out'}</> : <><LucideIcons.Fingerprint size={14}/>{loading ? 'Signing in…' : 'Sign In'}</>}
              </button>
              {user && (
                <>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                    <button className="btn btn-secondary" onClick={handleSave} style={{ fontSize:12 }}><LucideIcons.Upload size={13}/> Save</button>
                    <button className="btn btn-secondary" onClick={handleLoad} style={{ fontSize:12 }}><LucideIcons.Download size={13}/> Load</button>
                  </div>
                  {store.currentProjectId && <button className="btn btn-danger" onClick={handleDelete}><LucideIcons.Trash2 size={13}/> Delete Project</button>}
                </>
              )}
            </div>
          </div>

          {/* ── Selected Item Controls ── */}
          {(activeItem || store.selectedId === 'ROOM' || store.selectedId === 'FLOOR') && (
            <div className="sidebar-section" style={{ background: 'var(--surface-2)' }}>
              <p className="section-label"><LucideIcons.MousePointerClick size={10} />Selected Item</p>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'var(--space-4)' }}>
                <span style={{ fontSize:'var(--text-sm)', fontWeight:600, color:'var(--fg)' }}>{store.selectedId === 'ROOM' ? 'Room Walls' : store.selectedId === 'FLOOR' ? 'Floor' : activeItem?.name}</span>
                <button className="project-badge-close" onClick={() => store.selectFurniture(null)}><LucideIcons.X size={14}/></button>
              </div>

              {/* Only show scale/rotation if a furniture item is selected, not the room */}
              {activeItem && (
                <>
                  {/* Width / Depth sliders */}
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)', marginBottom:'var(--space-4)' }}>
                {/* Width */}
                <div className="slider-item">
                  <div className="slider-header">
                    <span className="slider-label">Width</span>
                    <span className="slider-value">{Math.round((activeItem.scaleX ?? activeItem.scale ?? 1) * activeBaseW)} cm</span>
                  </div>
                  <div className="slider-track">
                    <input
                      type="range" min="0.4" max="2.0" step="0.05"
                      value={activeItem.scaleX ?? activeItem.scale ?? 1}
                      onChange={e => store.updateFurniture(activeItem.id, { scaleX: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
                    <span style={{ fontSize:'var(--text-2xs)', color:'var(--muted-light)' }}>{Math.round(0.4 * activeBaseW)}</span>
                    <button
                      style={{ fontSize:'var(--text-2xs)', color:'var(--accent)', cursor:'pointer', background:'none', border:'none' }}
                      onClick={() => store.updateFurniture(activeItem.id, { scaleX: 1 })}
                    >Reset</button>
                    <span style={{ fontSize:'var(--text-2xs)', color:'var(--muted-light)' }}>{Math.round(2.0 * activeBaseW)}</span>
                  </div>
                </div>

                {/* Depth */}
                <div className="slider-item">
                  <div className="slider-header">
                    <span className="slider-label">Depth</span>
                    <span className="slider-value">{Math.round((activeItem.scaleZ ?? activeItem.scale ?? 1) * activeBaseD)} cm</span>
                  </div>
                  <div className="slider-track">
                    <input
                      type="range" min="0.4" max="2.0" step="0.05"
                      value={activeItem.scaleZ ?? activeItem.scale ?? 1}
                      onChange={e => store.updateFurniture(activeItem.id, { scaleZ: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
                    <span style={{ fontSize:'var(--text-2xs)', color:'var(--muted-light)' }}>{Math.round(0.4 * activeBaseD)}</span>
                    <button
                      style={{ fontSize:'var(--text-2xs)', color:'var(--accent)', cursor:'pointer', background:'none', border:'none' }}
                      onClick={() => store.updateFurniture(activeItem.id, { scaleZ: 1 })}
                    >Reset</button>
                    <span style={{ fontSize:'var(--text-2xs)', color:'var(--muted-light)' }}>{Math.round(2.0 * activeBaseD)}</span>
                  </div>
                </div>
              </div>

              {/* Rotation buttons */}
              <div style={{ display:'flex', gap:'var(--space-2)' }}>
                <button
                  className="btn btn-secondary" style={{ flex:1, padding:'8px', fontSize:12 }}
                  onClick={() => store.updateFurniture(activeItem.id, { rotation: activeItem.rotation + Math.PI / 12 })}
                >
                  <LucideIcons.RotateCcw size={13}/> Rotate L
                </button>
                <button
                  className="btn btn-secondary" style={{ flex:1, padding:'8px', fontSize:12 }}
                  onClick={() => store.updateFurniture(activeItem.id, { rotation: activeItem.rotation - Math.PI / 12 })}
                >
                  <LucideIcons.RotateCw size={13}/> Rotate R
                </button>
              </div>
                </>
              )}
            </div>
          )}

          {/* ── Furniture Catalog ── */}
          <div className="sidebar-section">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
              <p className="section-label" style={{ margin:0 }}><LucideIcons.LayoutGrid size={10}/>Catalog</p>
              <label className="btn btn-secondary" style={{ fontSize:11, padding:'4px 8px', margin:0, cursor:'pointer' }}>
                <LucideIcons.Upload size={12}/> Custom GLB
                <input type="file" accept=".glb" style={{ display:'none' }} onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = URL.createObjectURL(file);
                  store.addFurniture({
                    typeId: 'CustomGLB',
                    name: file.name.replace('.glb', ''),
                    category: 'custom',
                    position: [0, 0, 0],
                    rotation: 0,
                    matColor: store.currentColor,
                    matType: store.currentMatType,
                    scaleX: 1,
                    scaleZ: 1,
                    glbUrl: url
                  });
                  e.target.value = ''; // reset input
                }} />
              </label>
            </div>

            {/* Category tabs — two rows for 6 categories */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:4, background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:3, marginBottom:'var(--space-4)' }}>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`cat-tab ${store.currentCategory === cat.id ? 'active' : ''}`}
                  onClick={() => store.setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="furn-grid">
              {furnitureItems[store.currentCategory]?.map((item, i) => {
                const ItemIcon = (LucideIcons as any)[item.icon] || LucideIcons.Circle;
                return (
                  <button
                    key={item.typeId}
                    className="furn-card fade-up"
                    style={{ animationDelay:`${i * 0.04}s` }}
                    onClick={() => store.addFurniture({ typeId: item.typeId, name: item.name, category: store.currentCategory, position: [Math.random() - 0.5, 0, Math.random() - 0.5], rotation: 0, matColor: store.currentColor, matType: store.currentMatType, scale: 1 })}
                  >
                    <div className="icon-box"><ItemIcon size={26} strokeWidth={1.4}/></div>
                    <div className="furn-card-info">
                      <p className="furn-card-name">{item.name}</p>
                      <p className="furn-card-desc">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Material & Color ── */}
          <div className="sidebar-section">
            <p className="section-label"><LucideIcons.Palette size={10}/>Material &amp; Finish</p>

            <div className="mat-chips">
              {(['fabric','leather','wood','metal'] as const).map(t => (
                <button key={t} className={`mat-type ${store.currentMatType === t ? 'active' : ''}`} onClick={() => {
                  store.setMatType(t);
                  if (store.selectedId === 'ROOM') {
                    store.updateRoom({ wallMatType: t });
                  } else if (store.selectedId === 'FLOOR') {
                    store.updateRoom({ floorMatType: t });
                  } else if (store.selectedId) {
                    store.updateFurniture(store.selectedId, { matType: t });
                  }
                }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Swatch grid */}
            <div className="swatch-grid">
              {uniqueSwatches.map(c => (
                <button key={c} className={`mat-swatch ${store.currentColor === c ? 'active' : ''}`} style={{ background: c }} title={c}
                  onClick={() => {
                    store.setColor(c);
                    if (store.selectedId === 'ROOM') {
                      store.updateRoom({ wallColor: c, wallMatType: store.currentMatType });
                    } else if (store.selectedId === 'FLOOR') {
                      store.updateRoom({ floorColor: c, floorMatType: store.currentMatType });
                    } else if (store.selectedId) {
                      store.updateFurniture(store.selectedId, { matColor: c, matType: store.currentMatType });
                    }
                  }}
                />
              ))}

              {/* Color wheel picker button */}
              <div style={{ position:'relative', aspectRatio:'1/1' }}>
                <button
                  title="Custom color"
                  onClick={() => colorPickerRef.current?.click()}
                  style={{
                    width:'100%', height:'100%', borderRadius:'var(--radius-sm)',
                    border:'2px dashed var(--border)', background:'conic-gradient(from 0deg, hsl(0,70%,60%), hsl(60,70%,60%), hsl(120,70%,60%), hsl(180,70%,60%), hsl(240,70%,60%), hsl(300,70%,60%), hsl(360,70%,60%))',
                    cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
                    transition:'transform 0.15s, box-shadow 0.15s',
                    boxShadow: 'var(--shadow-xs)'
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
                >
                  <LucideIcons.Plus size={14} style={{ color:'white', filter:'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }}/>
                </button>
                <input
                  ref={colorPickerRef}
                  type="color"
                  defaultValue={store.currentColor}
                  style={{ position:'absolute', width:0, height:0, opacity:0, pointerEvents:'none' }}
                  onChange={e => addCustomColor(e.target.value)}
                />
              </div>
            </div>

            {/* Applied readout */}
            <div className="mat-readout">
              <span className="mat-readout-label">
                {store.selectedId === 'ROOM' ? 'Applied to Room Walls' : store.selectedId === 'FLOOR' ? 'Applied to Floor' : activeItem ? `Applied to ${activeItem.name}` : 'Next placement color'}
              </span>
              {store.currentColor
                ? <div className="mat-readout-value"><div className="mat-readout-swatch" style={{ background: store.currentColor }}/><span className="mat-readout-hex">{store.currentColor}</span></div>
                : <span className="mat-readout-none">None</span>
              }
            </div>
          </div>

          {/* ── Room Dimensions ── */}
          <div className="sidebar-section">
            <p className="section-label"><LucideIcons.Ruler size={10}/>Room Settings</p>
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
                {[
                  { label:'Width', min:4, max:14, step:0.5, val:store.room.width, unit:'m', onChange:(v:number)=>store.updateRoom({ width: v }) },
                  { label:'Depth', min:4, max:12, step:0.5, val:store.room.depth, unit:'m', onChange:(v:number)=>store.updateRoom({ depth: v }) },
                  { label:'Ceiling', min:2.5, max:5, step:0.25, val:store.room.height, unit:'m', onChange:(v:number)=>store.updateRoom({ height: v }) },
              ].map(({ label, min, max, step, val, unit, onChange }) => (
                <div key={label} className="slider-item">
                  <div className="slider-header">
                    <span className="slider-label">{label}</span>
                    <span className="slider-value">{val.toFixed(1)} {unit}</span>
                  </div>
                  <div className="slider-track">
                    <input type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(parseFloat(e.target.value))}/>
                  </div>
                </div>
              ))}
              </div>

            <div style={{ marginTop:'var(--space-5)' }}>
              <p style={{ fontSize:'var(--text-xs)', fontWeight:500, color:'var(--muted)', marginBottom:'var(--space-3)' }}>Wall Finish</p>
              <div className="wall-swatches">
                {['#FAF8F4','#E8E2D8','#D4C8B8','#B8C4C0','#C4B8A8'].map(c => (
                  <button key={c} className={`wall-swatch ${store.room.wallColor === c ? 'active' : ''}`} style={{ background:c }} onClick={() => store.updateRoom({ wallColor: c })}/>
                ))}
              </div>
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="sidebar-section" style={{ paddingBottom:'var(--space-10)' }}>
            <p className="section-label"><LucideIcons.Sliders size={10}/>Actions</p>
            <div className="btn-stack">
              <button className="btn btn-danger" onClick={() => store.selectedId && store.removeFurniture(store.selectedId!)} disabled={!store.selectedId} style={{ opacity: store.selectedId ? 1 : 0.4 }}>
                <LucideIcons.Trash2 size={14}/> Remove Selected
              </button>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                <button className="btn btn-ghost" onClick={() => store.resetRoom()} style={{ fontSize:12 }}><LucideIcons.RotateCcw size={13}/> Reset</button>
                <button className="btn btn-ghost" onClick={() => alert('Screenshot captured!')} style={{ fontSize:12 }}><LucideIcons.Camera size={13}/> Capture</button>
              </div>
            </div>
          </div>

        </div>
      </div>
      <Dialog {...dialogConfig} onClose={dialogConfig.onClose || closeDialog} />
    </>
  );
}
