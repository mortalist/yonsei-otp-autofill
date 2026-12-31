(async () => {
  const form = document.getElementById('mfaForm');
  const token = document.getElementById('mfaToken')?.value;
  if (!form || !token || form.dataset.verified === 'true') return;
  if (form.dataset.otpUri) return; // OTP 신규 등록 화면: 건드리지 않음

  const otpRadio = document.querySelector('form.select_verifi_wrap input[name="type"][value="otp"]');
  const otpInput = document.getElementById('otpNumber');
  const step = otpInput ? 'verify' : otpRadio ? 'select' : null;
  if (!step) return;

  // 로그인 한 번(mfaToken)당 단계별 1회만 시도한다 (반복 실패 시 계정 잠금 방지).
  const guard = 'yonseiOtp.' + step;
  if (sessionStorage.getItem(guard) === token) return;

  const ask = (msg) => chrome.runtime.sendMessage(msg);
  if (!(await ask('ready'))?.ready) return;

  if (step === 'select') {
    // 등록된 OTP가 없거나, 사용자가 '인증 방법 다시 선택'으로 돌아온 경우엔 직접 고르게 둔다.
    if (!otpRadio.closest('li').querySelector('[data-message="mfa.otp.registered"]')) return;
    if (document.referrer.includes('/user/mfa/')) return;
    sessionStorage.setItem(guard, token);
    otpRadio.checked = true;
    otpRadio.form.querySelector('button[type="submit"]').click();
    return;
  }

  await new Promise((r) => setTimeout(r, 400)); // 페이지의 버튼 스크립트가 준비될 때까지
  const { code } = await ask('code');
  if (!code || otpInput.value) return; // 사용자가 이미 입력 중이면 양보
  sessionStorage.setItem(guard, token);
  otpInput.value = code;
  document.getElementById('otpVerifyButton').click();
})();
