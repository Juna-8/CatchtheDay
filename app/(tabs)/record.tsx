import { useEffect } from 'react';
import { useRouter } from 'expo-router';

// 탭의 "기록" 버튼은 직접 모달을 여는 역할
export default function RecordTab() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/record/new');
  }, []);
  return null;
}
