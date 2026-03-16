import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

type SubscriptionContextValue = {
  isSubscribed: boolean;
  selectedPlan: 'monthly' | 'yearly';
  setSelectedPlan: (plan: 'monthly' | 'yearly') => void;
  activateSubscription: () => void;
  resetSubscription: () => void;
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  const value = useMemo(
    () => ({
      isSubscribed,
      selectedPlan,
      setSelectedPlan,
      activateSubscription: () => setIsSubscribed(true),
      resetSubscription: () => setIsSubscribed(false),
    }),
    [isSubscribed, selectedPlan]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used inside SubscriptionProvider');
  }

  return context;
}
