import { useSyncExternalStore } from 'react';

import { voximplantService } from '@/services/voximplant';

export const useSessionState = () => {
  return useSyncExternalStore(
    voximplantService.subscribeSessionState,
    voximplantService.getSessionState
  );
};