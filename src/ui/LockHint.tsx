import { useEffect, useState } from "react";

/**
 * Shows a "Click to look around" hint until the user successfully engages
 * Pointer Lock. Disappears the moment the document gains pointerlockelement.
 */
export function LockHint() {
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const update = () => setLocked(document.pointerLockElement !== null);
    document.addEventListener("pointerlockchange", update);
    update();
    return () => document.removeEventListener("pointerlockchange", update);
  }, []);

  if (locked) return null;
  return <div className="lock-hint">Click to look around</div>;
}
