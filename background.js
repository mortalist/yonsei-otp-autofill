importScripts('totp.js');

// 키는 확장 프로그램 내부에서만 읽는다. 웹페이지 쪽 스크립트에는 6자리 번호만 보낸다.
chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.runtime.openOptionsPage();
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!sender.url?.startsWith('https://ninfra.yonsei.ac.kr/sso5/yonsei/user/mfa/')) return;
  (async () => {
    const { secret, enabled = true } = await chrome.storage.local.get(['secret', 'enabled']);
    const ready = Boolean(secret) && enabled;
    if (msg === 'ready' || !ready) return { ready };
    if (msg !== 'code') return {};
    // 곧 바뀔 번호는 보내지 않고 다음 번호를 기다린다.
    const left = 30000 - (Date.now() % 30000);
    if (left < 3000) await new Promise((r) => setTimeout(r, left + 200));
    return { ready, code: await totp(secret) };
  })().then(reply, () => reply({ ready: false }));
  return true;
});
