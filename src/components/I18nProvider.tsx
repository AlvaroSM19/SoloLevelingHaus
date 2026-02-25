'use client';

import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';
import { ReactNode, useEffect, useState } from 'react';

export default function I18nProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(i18n.isInitialized);

  useEffect(() => {
    if (!i18n.isInitialized) {
      i18n.on('initialized', () => setReady(true));
    }
  }, []);

  // Always render children - i18n will show keys until translations load
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
