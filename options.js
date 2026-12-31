const $ = (id) => document.getElementById(id);
const store = chrome.storage.local;

async function refresh() {
  const { secret, enabled = true } = await store.get(['secret', 'enabled']);
  $('saved').hidden = !secret;
  $('secret').placeholder = secret ? '저장됨 (바꾸려면 새 키 입력)' : '';
  $('enabled').checked = enabled;
  $('code').textContent = secret ? await totp(secret) : '';
}

$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const secret = $('secret').value.replace(/\s+/g, '').toUpperCase();
  try {
    await totp(secret);
  } catch {
    $('status').textContent = '키 형식이 올바르지 않습니다. 영문 A~Z와 숫자 2~7로 된 설정키를 넣어주세요.';
    return;
  }
  await store.set({ secret });
  $('secret').value = '';
  $('status').textContent = '저장했습니다.';
  refresh();
});

$('remove').addEventListener('click', async () => {
  await store.remove('secret');
  $('status').textContent = '키를 삭제했습니다.';
  refresh();
});

$('enabled').addEventListener('change', () => store.set({ enabled: $('enabled').checked }));

refresh();
setInterval(refresh, 1000);
