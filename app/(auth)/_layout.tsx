import { Stack } from 'expo-router';
import { COLORS } from '@/lib/theme';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="setup" />
    </Stack>
  );
}
