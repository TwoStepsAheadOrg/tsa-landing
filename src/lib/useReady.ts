import { useEffect, useState } from 'react';

/** 스크립트가 붙었는지. 미리 그려 둔 폼은 그 전에 보내면 이름과 이메일이 주소에 실릴 수 있어 보내기 단추를 잠가 둔다 */
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
