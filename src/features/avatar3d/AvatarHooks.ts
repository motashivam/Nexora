import { useEffect } from 'react';
import { useAvatar3DStore, type Avatar3DState } from './AvatarStore';

/**
 * Syncs the existing app advisory state to the 3D Avatar state tracker.
 */
export function useAvatar3DSync(appState: string) {
  const setAvatarState = useAvatar3DStore((s) => s.setAvatarState);

  useEffect(() => {
    // Map existing app state string to 3D avatar posture states
    let targetState: Avatar3DState = 'idle';

    if (appState === 'listening') {
      targetState = 'listening';
    } else if (appState === 'thinking') {
      targetState = 'thinking';
    } else if (appState === 'speaking') {
      targetState = 'speaking';
    }

    setAvatarState(targetState);
  }, [appState, setAvatarState]);
}
export default useAvatar3DSync;
