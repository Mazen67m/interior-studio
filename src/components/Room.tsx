"use client";

import { useStore, MaterialType } from '@/store/useStore';
import { useMemo } from 'react';
import * as THREE from 'three';
import {
  makeWoodAlbedo, makeWoodBump,
  makeFabricAlbedo, makeFabricBump,
  makeLeatherAlbedo, makeLeatherBump,
  makeMetalAlbedo, makeMetalBump,
} from '@/lib/textureFactory';

function useWallMaterial(color: string, type: MaterialType, isSelected: boolean) {
  return useMemo(() => {
    const emissive = isSelected ? '#221810' : '#000000';
    const emissiveIntensity = isSelected ? 0.12 : 0;

    if (typeof window === 'undefined') {
      return <meshStandardMaterial color={color} emissive={emissive} side={THREE.DoubleSide} />;
    }

    if (type === 'wood') {
      return <meshStandardMaterial map={makeWoodAlbedo(color)} bumpMap={makeWoodBump()} bumpScale={0.5} roughness={0.72} metalness={0} emissive={emissive} emissiveIntensity={emissiveIntensity} side={THREE.DoubleSide} />;
    }
    if (type === 'fabric') {
      return <meshStandardMaterial map={makeFabricAlbedo(color)} bumpMap={makeFabricBump()} bumpScale={0.35} roughness={0.92} metalness={0} emissive={emissive} emissiveIntensity={emissiveIntensity} side={THREE.DoubleSide} />;
    }
    if (type === 'leather') {
      return <meshStandardMaterial map={makeLeatherAlbedo(color)} bumpMap={makeLeatherBump()} bumpScale={0.6} roughness={0.42} metalness={0.03} emissive={emissive} emissiveIntensity={emissiveIntensity} envMapIntensity={0.6} side={THREE.DoubleSide} />;
    }
    if (type === 'metal') {
      return <meshStandardMaterial map={makeMetalAlbedo(color)} bumpMap={makeMetalBump()} bumpScale={0.25} roughness={0.22} metalness={0.92} emissive={emissive} emissiveIntensity={emissiveIntensity} envMapIntensity={1.8} side={THREE.DoubleSide} />;
    }

    return <meshStandardMaterial color={color} roughness={0.85} metalness={0} emissive={emissive} emissiveIntensity={emissiveIntensity} side={THREE.DoubleSide} />;
  }, [color, type, isSelected]);
}

export default function Room() {
  const room = useStore(state => state.room);
  const selectedId = useStore(state => state.selectedId);
  const selectFurniture = useStore(state => state.selectFurniture);
  const { width: w, depth: d, height: h, wallColor, wallMatType, floorColor, floorMatType } = room;

  const isRoomSelected = selectedId === 'ROOM';
  const wallMaterial = useWallMaterial(wallColor, wallMatType || 'fabric', isRoomSelected);

  const isFloorSelected = selectedId === 'FLOOR';
  const floorMaterial = useWallMaterial(floorColor || '#C2A384', floorMatType || 'wood', isFloorSelected);

  const handleWallClick = (e: any) => {
    e.stopPropagation();
    selectFurniture('ROOM');
  };

  const handleFloorClick = (e: any) => {
    e.stopPropagation();
    selectFurniture('FLOOR');
  };

  return (
    <group onPointerMissed={(e) => { if (e.type === 'click') selectFurniture(null); }}>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} name="floor" onClick={handleFloorClick}>
        <planeGeometry args={[w, d]} />
        {floorMaterial}
      </mesh>

      {/* Back Wall */}
      <mesh receiveShadow position={[0, h / 2, -d / 2]} onClick={handleWallClick}>
        <planeGeometry args={[w, h]} />
        {wallMaterial}
      </mesh>

      {/* Left Wall */}
      <mesh receiveShadow position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} onClick={handleWallClick}>
        <planeGeometry args={[d, h]} />
        {wallMaterial}
      </mesh>

      {/* Right Wall */}
      <mesh receiveShadow position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} onClick={handleWallClick}>
        <planeGeometry args={[d, h]} />
        {wallMaterial}
      </mesh>

      {/* Front Wall (Transparent) */}
      <mesh position={[0, h / 2, d / 2]} rotation={[0, Math.PI, 0]} onClick={handleWallClick}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} onClick={handleWallClick}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} />
      </mesh>

      {/* Baseboards */}
      <mesh position={[0, 0.05, -d / 2 + 0.02]}>
        <boxGeometry args={[w, 0.1, 0.04]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[-w / 2 + 0.02, 0.05, 0]}>
        <boxGeometry args={[0.04, 0.1, d]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[w / 2 - 0.02, 0.05, 0]}>
        <boxGeometry args={[0.04, 0.1, d]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>

      {/* Window */}
      <group position={[0, h * 0.45, -d / 2 + 0.02]}>
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[w * 0.35, h * 0.4, 0.06]} />
          <meshStandardMaterial color="#E0E0E0" roughness={0.5} />
        </mesh>
        <mesh position={[-w * 0.08, 0, 0.02]}>
          <planeGeometry args={[w * 0.15, h * 0.36]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#F0F8FF" emissiveIntensity={0.8} roughness={0.1} metalness={0.8} transparent opacity={0.9} />
        </mesh>
        <mesh position={[w * 0.08, 0, 0.02]}>
          <planeGeometry args={[w * 0.15, h * 0.36]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#F0F8FF" emissiveIntensity={0.8} roughness={0.1} metalness={0.8} transparent opacity={0.9} />
        </mesh>
        {/* Soft glow light from window */}
        <rectAreaLight position={[0, 0, 0.1]} width={w * 0.3} height={h * 0.4} color="#FFF5E6" intensity={2} />
      </group>

      {/* Ceiling Lights */}
      {[[-w * 0.25, -d * 0.25], [w * 0.25, -d * 0.25], [-w * 0.25, d * 0.25], [w * 0.25, d * 0.25]].map((pos, i) => (
        <group key={i} position={[pos[0], h, pos[1]]}>
          <mesh position={[0, -0.015, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 0.03, 24]} />
            <meshStandardMaterial color="#333" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.03, 0]}>
            <circleGeometry args={[0.12, 24]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <pointLight position={[0, -0.2, 0]} color="#FFF5E6" intensity={0.5} distance={h * 1.5} decay={2} />
        </group>
      ))}

      {/* Grid Helper */}
      <gridHelper args={[Math.max(w, d) * 2, Math.max(w, d) * 4, '#CCBBAA', '#DDD4C8']} position={[0, 0.002, 0]} material-opacity={0.15} material-transparent />
    </group>
  );
}
