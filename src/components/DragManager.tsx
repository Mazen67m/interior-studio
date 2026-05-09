"use client";

import { useThree } from '@react-three/fiber';
import { useStore } from '@/store/useStore';
import { DragControls } from '@react-three/drei';
import { useState, useEffect } from 'react';

export default function DragManager({ children }: { children: React.ReactNode }) {
  const { camera, gl, scene } = useThree();
  const selectFurniture = useStore(state => state.selectFurniture);
  const updateFurniture = useStore(state => state.updateFurniture);
  const room = useStore(state => state.room);
  
  const [objects, setObjects] = useState<any[]>([]);

  // Collect all furniture groups to pass to DragControls
  useEffect(() => {
    const furnitureObjects: any[] = [];
    scene.traverse((child) => {
      if (child.userData?.isFurniture) {
        furnitureObjects.push(child);
      }
    });
    setObjects(furnitureObjects);
  }, [children, scene]);

  return (
    <DragControls
      objects={objects}
      camera={camera}
      gl={gl.domElement}
      onDragStart={(e) => {
        selectFurniture(e.object.userData.id);
      }}
      onDrag={(e) => {
        const item = e.object;
        // Clamp to room bounds
        const hw = room.width / 2 - 0.3;
        const hd = room.depth / 2 - 0.3;
        
        // Grid snapping
        let newX = Math.round(item.position.x / 0.25) * 0.25;
        let newZ = Math.round(item.position.z / 0.25) * 0.25;

        item.position.x = Math.max(-hw, Math.min(hw, newX));
        item.position.y = 0; // Keep on floor
        item.position.z = Math.max(-hd, Math.min(hd, newZ));
      }}
      onDragEnd={(e) => {
        updateFurniture(e.object.userData.id, {
          position: [e.object.position.x, e.object.position.y, e.object.position.z]
        });
      }}
    >
      {children}
    </DragControls>
  );
}
