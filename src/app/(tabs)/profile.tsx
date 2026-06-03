import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfileView } from '@/features/profiles/ProfileView';
import { useAuth } from '@/providers/auth';

export default function ProfileTab() {
  const { session } = useAuth();
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ProfileView userId={session!.user.id} />
    </SafeAreaView>
  );
}
