"use client";

import { MaterialType } from '@/store/useStore';
import * as THREE from 'three';
import { useMemo } from 'react';
import {
  makeWoodAlbedo, makeWoodBump,
  makeFabricAlbedo, makeFabricBump,
  makeLeatherAlbedo, makeLeatherBump,
  makeMetalAlbedo, makeMetalBump,
} from '@/lib/textureFactory';

/**
 * useMaterial — returns a <meshStandardMaterial> with procedurally-generated
 * canvas textures (albedo map + bump map) for realistic surface detail.
 * Textures are globally cached so they are only ever computed once.
 */
function useMaterial(color: string, type: MaterialType, isSelected: boolean) {
  return useMemo(() => {
    const emissive = isSelected ? '#221810' : '#000000';
    const emissiveIntensity = isSelected ? 0.12 : 0;

    // SSR guard — canvas not available on server
    if (typeof window === 'undefined') {
      return <meshStandardMaterial color={color} emissive={emissive} />;
    }

    if (type === 'wood') {
      const map     = makeWoodAlbedo(color);
      const bumpMap = makeWoodBump();
      return (
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.5}
          roughness={0.72}
          metalness={0}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      );
    }

    if (type === 'fabric') {
      const map     = makeFabricAlbedo(color);
      const bumpMap = makeFabricBump();
      return (
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.35}
          roughness={0.92}
          metalness={0}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      );
    }

    if (type === 'leather') {
      const map     = makeLeatherAlbedo(color);
      const bumpMap = makeLeatherBump();
      return (
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.6}
          roughness={0.42}
          metalness={0.03}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          envMapIntensity={0.6}
        />
      );
    }

    if (type === 'metal') {
      const map     = makeMetalAlbedo(color);
      const bumpMap = makeMetalBump();
      return (
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.25}
          roughness={0.22}
          metalness={0.92}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          envMapIntensity={1.8}
        />
      );
    }

    // Fallback — plain color
    return <meshStandardMaterial color={color} roughness={0.85} metalness={0} emissive={emissive} emissiveIntensity={emissiveIntensity} />;
  }, [color, type, isSelected]);
}

// Leg material — dark walnut wood texture
const legMaterial = (
  typeof window !== 'undefined'
    ? <meshStandardMaterial map={makeWoodAlbedo('#3B2F28')} bumpMap={makeWoodBump()} bumpScale={0.3} roughness={0.65} metalness={0} />
    : <meshStandardMaterial color="#3B2F28" roughness={0.6} metalness={0} />
);

// 1. Seating
export function ModernSofa({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  const mDark = useMaterial(new THREE.Color(matColor).offsetHSL(0, 0, 0.04).getStyle(), matType, isSelected);
  
  return (
    <group>
      {/* Seat */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>{m}<boxGeometry args={[2.1, 0.22, 0.85]} /></mesh>
      {/* Back */}
      <mesh position={[0, 0.67, -0.36]} castShadow>{m}<boxGeometry args={[2.1, 0.55, 0.14]} /></mesh>
      {/* Arms */}
      <mesh position={[-1.0, 0.52, 0]} castShadow>{m}<boxGeometry args={[0.12, 0.35, 0.85]} /></mesh>
      <mesh position={[1.0, 0.52, 0]} castShadow>{m}<boxGeometry args={[0.12, 0.35, 0.85]} /></mesh>
      {/* Legs */}
      {[[-0.9, 0.12, 0.32], [0.9, 0.12, 0.32], [-0.9, 0.12, -0.32], [0.9, 0.12, -0.32]].map((p, i) => (
        <mesh key={i} position={p as any} castShadow>{legMaterial}<cylinderGeometry args={[0.025, 0.025, 0.15, 8]} /></mesh>
      ))}
      {/* Cushions */}
      {[-0.52, 0, 0.52].map(x => <mesh key={`c-${x}`} position={[x, 0.49, 0.03]} castShadow>{mDark}<boxGeometry args={[0.58, 0.08, 0.65]} /></mesh>)}
      {[-0.52, 0, 0.52].map(x => <mesh key={`b-${x}`} position={[x, 0.62, -0.25]} castShadow>{mDark}<boxGeometry args={[0.55, 0.4, 0.1]} /></mesh>)}
    </group>
  );
}

export function Armchair({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.32, 0]} castShadow>{m}<boxGeometry args={[0.7, 0.2, 0.7]} /></mesh>
      <mesh position={[0, 0.62, -0.29]} castShadow>{m}<boxGeometry args={[0.7, 0.5, 0.12]} /></mesh>
      <mesh position={[-0.34, 0.47, 0]} castShadow>{m}<boxGeometry args={[0.1, 0.3, 0.7]} /></mesh>
      <mesh position={[0.34, 0.47, 0]} castShadow>{m}<boxGeometry args={[0.1, 0.3, 0.7]} /></mesh>
      {[[-0.28, 0.1, 0.28], [0.28, 0.1, 0.28], [-0.28, 0.1, -0.28], [0.28, 0.1, -0.28]].map((p, i) => (
        <mesh key={i} position={p as any} castShadow>{legMaterial}<cylinderGeometry args={[0.025, 0.025, 0.15, 8]} /></mesh>
      ))}
    </group>
  );
}

export function Ottoman({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.3, 0]} castShadow>{m}<cylinderGeometry args={[0.3, 0.3, 0.2, 24]} /></mesh>
      <mesh position={[0, 0.12, 0]} castShadow>{m}<cylinderGeometry args={[0.28, 0.25, 0.15, 24]} /></mesh>
      {[[-0.18, 0.025, 0.18], [0.18, 0.025, 0.18], [-0.18, 0.025, -0.18], [0.18, 0.025, -0.18]].map((p, i) => (
        <mesh key={i} position={p as any}>{legMaterial}<cylinderGeometry args={[0.02, 0.02, 0.05, 8]} /></mesh>
      ))}
    </group>
  );
}

// 2. Tables
export function CoffeeTable({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>{m}<boxGeometry args={[1.2, 0.04, 0.6]} /></mesh>
      <mesh position={[0, 0.1, 0]} receiveShadow>{m}<boxGeometry args={[1.0, 0.03, 0.5]} /></mesh>
      {[[-0.52, 0.19, 0.24], [0.52, 0.19, 0.24], [-0.52, 0.19, -0.24], [0.52, 0.19, -0.24]].map((p, i) => (
        <mesh key={i} position={p as any} castShadow>{legMaterial}<boxGeometry args={[0.03, 0.38, 0.03]} /></mesh>
      ))}
    </group>
  );
}

export function SideTable({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow>{m}<cylinderGeometry args={[0.22, 0.22, 0.03, 20]} /></mesh>
      <mesh position={[0, 0.26, 0]} castShadow>{legMaterial}<cylinderGeometry args={[0.025, 0.03, 0.47, 10]} /></mesh>
      <mesh position={[0, 0.01, 0]}>{legMaterial}<cylinderGeometry args={[0.18, 0.2, 0.02, 16]} /></mesh>
    </group>
  );
}

export function Console({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.72, 0]} castShadow>{m}<boxGeometry args={[1.3, 0.035, 0.35]} /></mesh>
      <mesh position={[0, 0.25, 0]}>{m}<boxGeometry args={[1.15, 0.025, 0.3]} /></mesh>
      {[[-0.58, 0.36, 0.13], [0.58, 0.36, 0.13], [-0.58, 0.36, -0.13], [0.58, 0.36, -0.13]].map((p, i) => (
        <mesh key={i} position={p as any} castShadow>{legMaterial}<cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /></mesh>
      ))}
    </group>
  );
}

// 3. Lighting
export function FloorLamp({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'metal', isSelected);
  return (
    <group>
      <mesh position={[0, 0.015, 0]} castShadow>{m}<cylinderGeometry args={[0.18, 0.2, 0.03, 16]} /></mesh>
      <mesh position={[0, 0.78, 0]} castShadow>{m}<cylinderGeometry args={[0.015, 0.015, 1.5, 8]} /></mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.2, 0.22, 16, 1, true]} />
        <meshStandardMaterial color="#F5E8D0" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 1.5, 0]} color="#FFE8C0" intensity={0.6} distance={5} />
    </group>
  );
}

export function PendantLight({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'metal', isSelected);
  // Using 3m default ceiling height approximation for wire
  return (
    <group>
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.8, 6]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 2.15, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={matColor} roughness={0.4} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 2.1, 0]} color="#FFE0A0" intensity={0.8} distance={6} />
    </group>
  );
}

export function TableLamp({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'fabric', isSelected);
  return (
    <group>
      <mesh position={[0, 0.02, 0]}>{m}<cylinderGeometry args={[0.08, 0.1, 0.04, 12]} /></mesh>
      <mesh position={[0, 0.18, 0]} castShadow>{m}<cylinderGeometry args={[0.05, 0.07, 0.28, 12]} /></mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.06, 0.14, 0.16, 16, 1, true]} />
        <meshStandardMaterial color="#FFF5E6" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 0.38, 0]} color="#FFE8C0" intensity={0.3} distance={3} />
    </group>
  );
}

// 4. Decor
export function Bookshelf({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'wood', isSelected);
  return (
    <group>
      <mesh position={[-0.38, 0.9, 0]} castShadow>{m}<boxGeometry args={[0.03, 1.8, 0.35]} /></mesh>
      <mesh position={[0.38, 0.9, 0]} castShadow>{m}<boxGeometry args={[0.03, 1.8, 0.35]} /></mesh>
      <mesh position={[0, 0.9, -0.165]}>{m}<boxGeometry args={[0.76, 1.8, 0.02]} /></mesh>
      {[0.01, 0.45, 0.9, 1.35, 1.79].map(y => (
        <mesh key={y} position={[0, y, 0.005]} receiveShadow>{m}<boxGeometry args={[0.73, 0.025, 0.33]} /></mesh>
      ))}
    </group>
  );
}

export function Plant({ matColor, isSelected }: any) {
  return (
    <group>
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.1, 0.22, 14]} />
        <meshStandardMaterial color={matColor} roughness={0.7} emissive={isSelected ? '#443322' : '#000000'} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.015, 8, 14]} />
        <meshStandardMaterial color={matColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.02, 14]} />
        <meshStandardMaterial color="#5C4033" roughness={1} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.01, 0.015, 0.3, 6]} />
        <meshStandardMaterial color="#3D5C2E" />
      </mesh>
      {/* Simple foliage */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#4A7A3F" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Rug({ matColor, isSelected }: any) {
  const m = useMemo(() => <meshStandardMaterial color={matColor} roughness={0.85} transparent opacity={0.92} emissive={isSelected ? '#443322' : '#000000'} />, [matColor, isSelected]);
  return (
    <group>
      <mesh position={[0, 0.008, 0]} receiveShadow>{m}<boxGeometry args={[2.0, 0.015, 1.4]} /></mesh>
    </group>
  );
}

export function TVStand({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'wood', isSelected);
  return (
    <group>
      <mesh position={[0, 0.22, 0]} castShadow>{m}<boxGeometry args={[1.5, 0.4, 0.4]} /></mesh>
      <mesh position={[0, 0.43, 0]} castShadow>{m}<boxGeometry args={[1.52, 0.02, 0.42]} /></mesh>
      <mesh position={[-0.36, 0.22, 0.2]}>
        <boxGeometry args={[0.6, 0.32, 0.01]} />
        <meshStandardMaterial color="#2D2D2D" roughness={0.5} />
      </mesh>
      <mesh position={[0.36, 0.22, 0.2]}>
        <boxGeometry args={[0.6, 0.32, 0.01]} />
        <meshStandardMaterial color="#2D2D2D" roughness={0.5} />
      </mesh>
      {[[-0.7, 0.02, 0.16], [0.7, 0.02, 0.16], [-0.7, 0.02, -0.16], [0.7, 0.02, -0.16]].map((p, i) => (
        <mesh key={i} position={p as any}>{legMaterial}<cylinderGeometry args={[0.02, 0.02, 0.04, 8]} /></mesh>
      ))}
      <mesh position={[0, 0.82, 0]} castShadow>
        <boxGeometry args={[1.2, 0.7, 0.04]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.82, 0.022]}>
        <planeGeometry args={[1.12, 0.62]} />
        <meshStandardMaterial color="#111122" roughness={0.1} metalness={0.2} />
      </mesh>
    </group>
  );
}

// ── NEW SEATING ──────────────────────────────────────────────

export function LoveSeat({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  const mD = useMaterial(new THREE.Color(matColor).offsetHSL(0,0,0.05).getStyle(), matType, isSelected);
  return (
    <group>
      <mesh position={[0, 0.34, 0]} castShadow>{m}<boxGeometry args={[1.4, 0.22, 0.85]} /></mesh>
      <mesh position={[0, 0.67, -0.36]} castShadow>{m}<boxGeometry args={[1.4, 0.52, 0.13]} /></mesh>
      <mesh position={[-0.65, 0.52, 0]} castShadow>{m}<boxGeometry args={[0.12, 0.32, 0.85]} /></mesh>
      <mesh position={[0.65, 0.52, 0]} castShadow>{m}<boxGeometry args={[0.12, 0.32, 0.85]} /></mesh>
      {[[-0.55,0.12,0.32],[0.55,0.12,0.32],[-0.55,0.12,-0.32],[0.55,0.12,-0.32]].map((p,i)=>(
        <mesh key={i} position={p as any}>{legMaterial}<cylinderGeometry args={[0.025,0.025,0.15,8]} /></mesh>
      ))}
      {[-0.3,0.3].map(x=><mesh key={x} position={[x,0.49,0.03]} castShadow>{mD}<boxGeometry args={[0.56,0.08,0.65]} /></mesh>)}
    </group>
  );
}

export function ChaiseLounger({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.32,0]} castShadow>{m}<boxGeometry args={[1.8,0.2,0.75]} /></mesh>
      <mesh position={[-0.75,0.55,-0.3]} castShadow>{m}<boxGeometry args={[0.3,0.45,0.14]} /></mesh>
      <mesh position={[0.85,0.42,0]} castShadow>{m}<boxGeometry args={[0.12,0.22,0.75]} /></mesh>
      {[[-0.8,0.11,0.3],[0.8,0.11,0.3],[-0.8,0.11,-0.3],[0.8,0.11,-0.3]].map((p,i)=>(
        <mesh key={i} position={p as any}>{legMaterial}<cylinderGeometry args={[0.022,0.022,0.12,8]} /></mesh>
      ))}
    </group>
  );
}

export function DiningChair({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.46,0]} castShadow>{m}<boxGeometry args={[0.46,0.06,0.46]} /></mesh>
      <mesh position={[0,0.78,-0.19]} castShadow>{m}<boxGeometry args={[0.44,0.56,0.05]} /></mesh>
      {[[-0.19,0.23,0.19],[0.19,0.23,0.19],[-0.19,0.23,-0.19],[0.19,0.23,-0.19]].map((p,i)=>(
        <mesh key={i} position={p as any}>{legMaterial}<boxGeometry args={[0.03,0.46,0.03]} /></mesh>
      ))}
    </group>
  );
}

export function BarStool({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.74,0]} castShadow>{m}<cylinderGeometry args={[0.2,0.2,0.06,18]} /></mesh>
      <mesh position={[0,0.37,0]} castShadow>{legMaterial}<cylinderGeometry args={[0.025,0.025,0.68,8]} /></mesh>
      <mesh position={[0,0.02,0]}>{legMaterial}<cylinderGeometry args={[0.16,0.18,0.03,14]} /></mesh>
    </group>
  );
}

// ── NEW TABLES ───────────────────────────────────────────────

export function DiningTable({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.75,0]} castShadow receiveShadow>{m}<boxGeometry args={[1.8,0.05,0.9]} /></mesh>
      {[[-0.82,0.37,0.38],[0.82,0.37,0.38],[-0.82,0.37,-0.38],[0.82,0.37,-0.38]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow>{m}<boxGeometry args={[0.06,0.75,0.06]} /></mesh>
      ))}
      <mesh position={[0,0.02,0]}>{m}<boxGeometry args={[1.6,0.03,0.7]} /></mesh>
    </group>
  );
}

export function DeskTable({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.74,0]} castShadow>{m}<boxGeometry args={[1.4,0.04,0.65]} /></mesh>
      <mesh position={[-0.65,0.37,0]}>{m}<boxGeometry args={[0.04,0.74,0.6]} /></mesh>
      <mesh position={[0.65,0.37,0]}>{m}<boxGeometry args={[0.04,0.74,0.6]} /></mesh>
      <mesh position={[-0.3,0.45,0]}>{m}<boxGeometry args={[0.6,0.5,0.04]} /></mesh>
    </group>
  );
}

export function NightStand({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.42,0]} castShadow>{m}<boxGeometry args={[0.45,0.45,0.4]} /></mesh>
      <mesh position={[0,0.65,0]}>{m}<boxGeometry args={[0.47,0.03,0.42]} /></mesh>
      <mesh position={[0,0.42,0.2]}><meshStandardMaterial color="#D0C8BF" roughness={0.3}/><boxGeometry args={[0.38,0.36,0.01]} /></mesh>
      {[[-0.18,0.09,0.16],[0.18,0.09,0.16],[-0.18,0.09,-0.16],[0.18,0.09,-0.16]].map((p,i)=>(
        <mesh key={i} position={p as any}>{legMaterial}<cylinderGeometry args={[0.02,0.02,0.18,8]} /></mesh>
      ))}
    </group>
  );
}

// ── STORAGE ──────────────────────────────────────────────────

export function Dresser({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.45,0]} castShadow>{m}<boxGeometry args={[1.2,0.9,0.5]} /></mesh>
      <mesh position={[0,0.91,0]}>{m}<boxGeometry args={[1.22,0.04,0.52]} /></mesh>
      {[-0.28,0,0.28].flatMap(x=>[-0.12,0.3].map(y=>(
        <mesh key={`${x}${y}`} position={[x,y+0.45,0.26]}><meshStandardMaterial color="#C9B99A" roughness={0.4}/><boxGeometry args={[0.34,0.22,0.02]} /></mesh>
      )))}
      {[-0.28,0,0.28].flatMap(x=>[-0.12,0.3].map(y=>(
        <mesh key={`h${x}${y}`} position={[x,y+0.45,0.28]}><meshStandardMaterial color="#888" roughness={0.3} metalness={0.6}/><sphereGeometry args={[0.014,8,8]} /></mesh>
      )))}
    </group>
  );
}

export function WardrobeUnit({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,1.0,0]} castShadow>{m}<boxGeometry args={[2.0,2.0,0.55]} /></mesh>
      <mesh position={[0,2.01,0]}>{m}<boxGeometry args={[2.02,0.04,0.57]} /></mesh>
      {[-0.5,0.5].map(x=>(
        <mesh key={x} position={[x,1.0,0.285]}><meshStandardMaterial color="#D5CAB8" roughness={0.35}/><boxGeometry args={[0.95,1.92,0.02]} /></mesh>
      ))}
      {[-0.5,0.5].map(x=>(
        <mesh key={`h${x}`} position={[x,1.0,0.295]}><meshStandardMaterial color="#999" roughness={0.2} metalness={0.7}/><cylinderGeometry args={[0.01,0.01,0.18,8]} /></mesh>
      ))}
    </group>
  );
}

export function ShoeRack({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      {[0.12,0.32,0.52].map(y=>(
        <mesh key={y} position={[0,y,0]}>{m}<boxGeometry args={[0.9,0.025,0.3]} /></mesh>
      ))}
      {[-0.43,0.43].map(x=>[0,0.52].map(y=>(
        <mesh key={`${x}${y}`} position={[x,y+0.27,0]}>{m}<boxGeometry args={[0.04,0.54,0.28]} /></mesh>
      )))}
    </group>
  );
}

export function KitchenIsland({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  const mTop = useMaterial('#D4CAB8', 'wood', isSelected);
  return (
    <group>
      <mesh position={[0,0.45,0]} castShadow>{m}<boxGeometry args={[1.5,0.9,0.8]} /></mesh>
      <mesh position={[0,0.91,0]}>{mTop}<boxGeometry args={[1.52,0.04,0.82]} /></mesh>
      {[-0.5,0,0.5].map(x=>(
        <mesh key={x} position={[x,0.45,-0.38]}><meshStandardMaterial color="#C9B99A" roughness={0.4}/><boxGeometry args={[0.38,0.76,0.02]} /></mesh>
      ))}
    </group>
  );
}

// ── LIGHTING ─────────────────────────────────────────────────

export function CeilingLight({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'metal', isSelected);
  return (
    <group>
      <mesh position={[0,2.95,0]}>{m}<cylinderGeometry args={[0.28,0.28,0.04,20]} /></mesh>
      <mesh position={[0,2.87,0]}>{m}<cylinderGeometry args={[0.22,0.26,0.14,20]} /></mesh>
      <mesh position={[0,2.86,0]}>
        <cylinderGeometry args={[0.18,0.2,0.06,20,1,true]} />
        <meshStandardMaterial color="#FEFDE8" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0,2.8,0]} color="#FFF5DC" intensity={1.0} distance={8} />
    </group>
  );
}

export function WallSconce({ matColor, isSelected }: any) {
  const m = useMaterial(matColor, 'metal', isSelected);
  return (
    <group position={[0,1.5,0]}>
      <mesh position={[0,0,0.04]}>{m}<boxGeometry args={[0.06,0.18,0.08]} /></mesh>
      <mesh position={[0,0.12,0.1]}>{m}<cylinderGeometry args={[0.005,0.005,0.12,6]} /></mesh>
      <mesh position={[0,0.18,0.14]}>
        <cylinderGeometry args={[0.04,0.08,0.1,12,1,true]} />
        <meshStandardMaterial color="#FFF5E0" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0,0.15,0.2]} color="#FFE8B0" intensity={0.4} distance={3} />
    </group>
  );
}

// ── DECOR ────────────────────────────────────────────────────

export function FloorMirror({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.9,0]} castShadow>{m}<boxGeometry args={[0.65,1.8,0.06]} /></mesh>
      <mesh position={[0,0.9,-0.01]}>
        <boxGeometry args={[0.56,1.66,0.01]} />
        <meshStandardMaterial color="#C8D8E8" roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[0,0.02,0.05]}>{m}<boxGeometry args={[0.18,0.04,0.18]} /></mesh>
    </group>
  );
}

export function WallArt({ matColor, matType, isSelected }: any) {
  const mFrame = useMaterial('#5C4033', 'wood', isSelected);
  return (
    <group position={[0,1.4,0]}>
      <mesh castShadow>{mFrame}<boxGeometry args={[0.84,0.64,0.04]} /></mesh>
      <mesh position={[0,0,0.021]}>
        <boxGeometry args={[0.76,0.56,0.01]} />
        <meshStandardMaterial color={matColor} roughness={0.9} />
      </mesh>
    </group>
  );
}

export function FlowerVase({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      <mesh position={[0,0.12,0]} castShadow>{m}<cylinderGeometry args={[0.06,0.1,0.24,14]} /></mesh>
      <mesh position={[0,0.26,0]}>{m}<cylinderGeometry args={[0.04,0.06,0.06,14]} /></mesh>
      {[0,1.2,2.4].map(r=>(
        <mesh key={r} position={[Math.sin(r)*0.04, 0.38, Math.cos(r)*0.04]}>
          <sphereGeometry args={[0.04,8,8]} />
          <meshStandardMaterial color="#D0455A" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function RoomDivider({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  const angles = [0, 0.35, -0.35, 0];
  const offsets = [-0.45, -0.15, 0.15, 0.45];
  return (
    <group>
      {offsets.map((x, i) => (
        <mesh key={i} position={[x, 0.9, 0]} rotation={[0, angles[i], 0]} castShadow>
          {m}<boxGeometry args={[0.28, 1.8, 0.04]} />
        </mesh>
      ))}
    </group>
  );
}

// ── BEDROOM ──────────────────────────────────────────────────

function BedBase({ w, matColor, matType, isSelected }: { w: number } & any) {
  const mFrame = useMaterial(matColor, matType, isSelected);
  const mSheet = useMaterial('#F2EEE8', 'fabric', false);
  const mPillow = useMaterial('#FFFFFF', 'fabric', false);
  return (
    <group>
      {/* Frame */}
      <mesh position={[0,0.18,0]} castShadow>{mFrame}<boxGeometry args={[w+0.08,0.36,2.1]} /></mesh>
      {/* Headboard */}
      <mesh position={[0,0.65,-0.98]} castShadow>{mFrame}<boxGeometry args={[w+0.08,0.94,0.1]} /></mesh>
      {/* Mattress */}
      <mesh position={[0,0.4,0]} castShadow>{mSheet}<boxGeometry args={[w,0.2,1.9]} /></mesh>
      {/* Pillows */}
      {(w > 1.5 ? [-0.3,0.3] : [0]).map((px:number)=>(
        <mesh key={px} position={[px*w/1.6, 0.52, -0.72]} castShadow>{mPillow}<boxGeometry args={[0.55,0.1,0.38]} /></mesh>
      ))}
      {/* Duvet */}
      <mesh position={[0,0.42,0.3]} castShadow>{mSheet}<boxGeometry args={[w-0.06,0.14,1.24]} /></mesh>
      {/* Legs */}
      {[[-w/2+0.06,0.07,0.92],[w/2-0.06,0.07,0.92],[-w/2+0.06,0.07,-0.92],[w/2-0.06,0.07,-0.92]].map((p,i)=>(
        <mesh key={i} position={p as any}>{legMaterial}<boxGeometry args={[0.07,0.14,0.07]} /></mesh>
      ))}
    </group>
  );
}

export function QueenBed({ matColor, matType, isSelected }: any) {
  return <BedBase w={1.6} matColor={matColor} matType={matType} isSelected={isSelected} />;
}

export function KingBed({ matColor, matType, isSelected }: any) {
  return <BedBase w={1.9} matColor={matColor} matType={matType} isSelected={isSelected} />;
}

export function Vanity({ matColor, matType, isSelected }: any) {
  const m = useMaterial(matColor, matType, isSelected);
  return (
    <group>
      {/* Table */}
      <mesh position={[0,0.72,0]} castShadow>{m}<boxGeometry args={[0.9,0.03,0.45]} /></mesh>
      {[-0.42,0.42].map(x=>(
        <mesh key={x} position={[x,0.36,0]}>{m}<boxGeometry args={[0.04,0.72,0.42]} /></mesh>
      ))}
      {/* Mirror */}
      <mesh position={[0,1.2,-0.2]} castShadow>{m}<boxGeometry args={[0.82,0.74,0.04]} /></mesh>
      <mesh position={[0,1.2,-0.18]}>
        <boxGeometry args={[0.74,0.66,0.01]} />
        <meshStandardMaterial color="#C8D8E8" roughness={0.05} metalness={0.9} />
      </mesh>
      {/* Stool */}
      <mesh position={[0,0.45,0.36]} castShadow>
        <meshStandardMaterial color="#E8D8C0" roughness={0.85} />
        <cylinderGeometry args={[0.22,0.22,0.08,16]} />
      </mesh>
    </group>
  );
}
