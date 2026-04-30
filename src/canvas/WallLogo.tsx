import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { LinearFilter } from "three";

/**
 * Flat plane on a wall showing a logo PNG. Placed slightly off the wall
 * surface to avoid z-fighting. Set `mirrorTextureX` when the plane is
 * rotated 180° around Y (e.g. on a south wall) so text reads correctly.
 */
export function WallLogo({
  src,
  position,
  rotation = [0, 0, 0],
  size,
  mirrorTextureX = false,
}: {
  src: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number];
  mirrorTextureX?: boolean;
}) {
  const tex = useTexture(src);

  // Slight blur on the mip chain so the logo doesn't shimmer in the lighter cone
  useMemo(() => {
    tex.minFilter = LinearFilter;
    tex.magFilter = LinearFilter;
  }, [tex]);

  // Mirror the texture along U when the plane is rotated 180° around Y,
  // otherwise the text would read backwards.
  useEffect(() => {
    if (mirrorTextureX) {
      tex.center.set(0.5, 0.5);
      tex.repeat.set(-1, 1);
      tex.needsUpdate = true;
    }
  }, [tex, mirrorTextureX]);

  const [w, h] = size;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial
        map={tex}
        transparent
        roughness={0.85}
        emissive="#1a1a1a"
        emissiveIntensity={0.05}
      />
    </mesh>
  );
}
