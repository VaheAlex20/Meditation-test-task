import { Redirect } from 'expo-router';

import { useSubscription } from '@/context/subscription-context';

export default function IndexRoute() {
  const { isSubscribed } = useSubscription();

  if (isSubscribed) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/paywall" />;
}
