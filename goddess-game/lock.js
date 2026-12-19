// 게임에 들어갈 때 비밀번호. 숫자 자체는 적지 않고, 섞은 값(해시)만 적어 둠. 장난스러운 문이지 진짜 보안은 아님
{
  const mix = s => { let a = 5381; for (let n = 0; n < 5000; n++) for (const c of 'pandemonium' + s) a = Math.imul(a ^ c.charCodeAt(0), 16777619) + n >>> 0; return a.toString(36); };
  const KEYHASH = '1ng847t';
  const box = document.createElement('div'); box.id = 'lock'; let typed = '';
  box.innerHTML = '<h2>비밀의 바 입장</h2><p>비밀번호 네 자리를 눌러 주세요</p><div class="dots">' + '<i></i>'.repeat(4) + '</div><div class="keys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? '지우기' : k}">${k}</button>`).join('') + '</div>';
  $('#s').append(box);
  const show = () => box.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < typed.length));
  const press = k => {
    if (!box.isConnected || typed.length >= 4) return;
    if (k === '⌫') { typed = typed.slice(0, -1); return show(); }
    typed += k; SND.card(); show(); if (typed.length < 4) return;
    if (mix(typed) === KEYHASH) { SND.win(); setTimeout(() => box.remove(), 250); }
    else { SND.bad(); box.classList.add('no'); box.querySelector('p').textContent = '틀렸어요. 다시 눌러 주세요'; setTimeout(() => { typed = ''; box.classList.remove('no'); show(); }, 500); }
  };
  box.onclick = e => { const k = e.target.dataset?.k; if (k) press(k); };
  addEventListener('keydown', e => { if (!box.isConnected) return; if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); if (e.key !== 'Tab' && e.key !== 'F5') { e.stopImmediatePropagation(); if (e.key !== 'Enter' || !box.contains(document.activeElement)) e.preventDefault(); } }, true);
}
