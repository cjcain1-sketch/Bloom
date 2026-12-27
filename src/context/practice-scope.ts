import { createContext } from 'react';

export type PracticeScope = {
  /** True while Practice Mode is on: everything saved is kept apart from the real information. */
  practice: boolean;
  /** Goes up each time practice information is reset, so screens read it again. */
  version: number;
};

export const PracticeScopeContext = createContext<PracticeScope>({ practice: false, version: 0 });
