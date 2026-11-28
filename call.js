// زر الاتصال: بيعرض الرقم وينسخه، عشان لو الدايلر ماتفتحش يكون الرقم قدامك
(function () {
  const btn = document.getElementById('callBtn');
  const note = document.getElementById('callNote');
  if (!btn || !note) return;
  const number = '01114011070';

  const show = copied => {
    note.textContent = 'الرقم: ' + number + (copied ? ' (اتنسخ)' : '');
    note.hidden = false;
  };

  btn.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(number).then(() => show(true), () => show(false));
    } else {
      show(false);
    }
  });
})();
