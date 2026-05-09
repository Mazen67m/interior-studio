import { create } from 'zustand';

export type MaterialType = 'fabric' | 'leather' | 'wood' | 'metal';

export interface FurnitureItem {
  id: string;             // Unique instance ID
  typeId: string;         // Maps to component name in FurnitureLibrary
  name: string;
  category: string;
  position: [number, number, number];
  rotation: number;       // Y-axis rotation in radians
  matColor: string;
  matType: MaterialType;
  scale?: number;         // Legacy uniform scale
  scaleX?: number;        // Width scale
  scaleZ?: number;        // Depth scale
  glbUrl?: string;        // Object URL for uploaded custom .glb models
}

export interface RoomState {
  width: number;
  depth: number;
  height: number;
  wallColor: string;
  wallMatType: MaterialType;
  floorColor: string;
  floorMatType: MaterialType;
}

interface AppState {
  // Room
  room: RoomState;
  updateRoom: (update: Partial<RoomState>) => void;

  // Furniture
  placedItems: FurnitureItem[];
  selectedId: string | null;
  addFurniture: (item: Omit<FurnitureItem, 'id'>) => void;
  updateFurniture: (id: string, update: Partial<FurnitureItem>) => void;
  removeFurniture: (id: string) => void;
  selectFurniture: (id: string | null) => void;
  resetRoom: () => void;

  // UI State
  currentCategory: string;
  setCategory: (cat: string) => void;
  currentMatType: MaterialType;
  setMatType: (type: MaterialType) => void;
  currentColor: string;
  setColor: (color: string) => void;

  // Cloud State
  currentProjectId: string | null;
  currentProjectName: string;
  setCurrentProject: (id: string | null, name: string) => void;
  loadProjectData: (room: RoomState, items: FurnitureItem[]) => void;

  // View Controls
  cameraView: 'perspective' | 'top' | 'front';
  setCameraView: (view: 'perspective' | 'top' | 'front') => void;
  autoRotate: boolean;
  setAutoRotate: (rotate: boolean) => void;
}

const DEFAULT_ROOM: RoomState = { width: 8, depth: 6, height: 3, wallColor: '#FAF8F4', wallMatType: 'fabric', floorColor: '#C2A384', floorMatType: 'wood' };

export const useStore = create<AppState>((set) => ({
  room: DEFAULT_ROOM,
  updateRoom: (update) => set((s) => ({ room: { ...s.room, ...update } })),

  placedItems: [],
  selectedId: null,
  addFurniture: (item) =>
    set((s) => ({
      placedItems: [
        ...s.placedItems,
        { ...item, scale: item.scale ?? 1.0, id: Math.random().toString(36).substring(2, 9) },
      ],
    })),
  updateFurniture: (id, update) =>
    set((s) => ({
      placedItems: s.placedItems.map((item) => (item.id === id ? { ...item, ...update } : item)),
    })),
  removeFurniture: (id) =>
    set((s) => ({
      placedItems: s.placedItems.filter((item) => item.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),
  selectFurniture: (id) => set({ selectedId: id }),
  resetRoom: () =>
    set({
      placedItems: [],
      selectedId: null,
      room: DEFAULT_ROOM,
      currentProjectId: null,
      currentProjectName: 'Unsaved Project',
      cameraView: 'perspective',
      autoRotate: false,
    }),

  currentCategory: 'seating',
  setCategory: (cat) => set({ currentCategory: cat }),
  currentMatType: 'fabric',
  setMatType: (type) => set({ currentMatType: type }),
  currentColor: '#8A8478',
  setColor: (color) => set({ currentColor: color }),

  currentProjectId: null,
  currentProjectName: 'Unsaved Project',
  setCurrentProject: (id, name) => set({ currentProjectId: id, currentProjectName: name }),
  loadProjectData: (room, items) =>
    set({
      room,
      placedItems: items.map((i) => ({ ...i, scale: i.scale ?? 1.0 })),
      selectedId: null,
    }),

  cameraView: 'perspective',
  setCameraView: (view) => set({ cameraView: view }),
  autoRotate: false,
  setAutoRotate: (rotate) => set({ autoRotate: rotate }),
}));
