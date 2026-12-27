import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { Linking } from 'react-native';

import { NoticeDialog } from '@/components/ui/dialog';
import { useSettings } from '@/context/settings';
import { toDialNumber } from '@/lib/contacts';

type PlaceCall = (number: string, who: string, onFail?: () => void) => void;

const CallsContext = createContext<PlaceCall | undefined>(undefined);

/**
 * The one place a phone call is started from. In Practice Mode no call is ever placed:
 * a message says what would have happened, so a tap can never reach a real person or 911.
 */
export function CallsProvider({ children }: PropsWithChildren) {
  const { practiceMode } = useSettings();
  const [practiceCall, setPracticeCall] = useState<string | null>(null);

  const placeCall = useCallback<PlaceCall>(
    (number, who, onFail) => {
      if (practiceMode) {
        setPracticeCall(who);
        return;
      }
      Linking.openURL(`tel:${toDialNumber(number)}`).catch(() => onFail?.());
    },
    [practiceMode],
  );

  const value = useMemo(() => placeCall, [placeCall]);

  return (
    <CallsContext.Provider value={value}>
      {children}
      <NoticeDialog
        visible={practiceCall !== null}
        title="Practice call"
        message={`In real use, Bloom would call ${practiceCall ?? ''} now. No call was placed, because Practice Mode is on.`}
        onClose={() => setPracticeCall(null)}
      />
    </CallsContext.Provider>
  );
}

export function useCall() {
  const context = useContext(CallsContext);
  if (!context) throw new Error('useCall must be used inside a CallsProvider.');
  return context;
}

