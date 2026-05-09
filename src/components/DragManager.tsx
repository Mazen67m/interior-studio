"use client";

import { useThree } from '@react-three/fiber';
import { useStore } from '@/store/useStore';
import { DragControls } from 'three-stdlib';
import { useState, useEffect } from 'react';

export default function DragManager({ children }: { children: React.ReactNode }) {
  const { camera, gl, scene, controls } = useThree();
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

  useEffect(() => {
    if (objects.length === 0) return;

    const dragControls = new DragControls(objects, camera, gl.domElement);

    dragControls.addEventListener('dragstart', (e: any) => {
      selectFurniture(e.object.userData.id);
      if (controls) {
        (controls as any).enabled = false;
      }
    });

    dragControls.addEventListener('drag', (e: any) => {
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
    });

    dragControls.addEventListener('dragend', (e: any) => {
      updateFurniture(e.object.userData.id, {
        position: [e.object.position.x, e.object.position.y, e.object.position.z]
      });
      if (controls) {
        (controls as any).enabled = true;
      }
    });

    return () => {
      dragControls.dispose();
    };
  }, [objects, camera, gl.domElement, room, selectFurniture, updateFurniture, controls]);

  return <>{children}</>;
}
