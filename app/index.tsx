import { Redirect } from 'expo-router';
import { useSession } from './_layout';

export default function Index() {
  const session = useSession();
  if (session) {
    return <Redirect href="/(app)/home" />;
  }
  return <Redirect href="/(auth)/login" />;
}
