let classroomLessons = [];
let classroomQuestions = [];
const classroomStatus = text => { document.getElementById('classroom-import-status').innerText = text; };
function requestClassroomQuestions() {
  if (window.parent === window) {
    classroomStatus('افتح اللعبة من تبويب «المراوغة النارية» داخل درس في الصف الذكي لاستيراد أسئلته.');
    return;
  }
  classroomStatus('جارٍ طلب أسئلة الدروس من الصف الذكي…');
  window.parent.postMessage({ type: 'fire_need_questions' }, 'https://namthaja.app');
  window.parent.postMessage({ type: 'fire_need_questions' }, 'https://www.namthaja.app');
}
function receiveClassroomQuestions(data) {
  classroomLessons = Array.isArray(data.lessons) ? data.lessons : [];
  classroomQuestions = (Array.isArray(data.list) ? data.list : []).filter(item =>
    item && item.t === 'mcq' && typeof item.q === 'string' && Array.isArray(item.c) &&
    item.c.length >= 4 && Number.isInteger(item.a) && item.a >= 0 && item.a < item.c.length
  );
  const available = new Set(classroomQuestions.map(item => item.lesson));
  const list = document.getElementById('classroom-lesson-list');
  list.innerHTML = '';
  classroomLessons.filter(lesson => available.has(lesson.key)).forEach(lesson => {
    const count = classroomQuestions.filter(item => item.lesson === lesson.key).length;
    const label = document.createElement('label');
    label.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px 0;cursor:pointer';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox'; checkbox.value = lesson.key; checkbox.checked = true;
    const text = document.createElement('span'); text.innerText = `${lesson.title} (${count} أسئلة)`;
    label.append(checkbox, text); list.appendChild(label);
  });
  document.getElementById('classroom-lessons').classList.toggle('hidden', classroomQuestions.length === 0);
  classroomStatus(classroomQuestions.length ? `وصل ${classroomQuestions.length} سؤال اختيار من متعدد. حدد الدروس ثم أنشئ البنك.` : 'لم تصل أسئلة اختيار من متعدد بأربعة خيارات. يمكنك استخدام البنوك المحلية أو توليد بنك جديد.');
}
function importSelectedClassroomLessons() {
  const selected = [...document.querySelectorAll('#classroom-lesson-list input:checked')].map(input => input.value);
  const questions = classroomQuestions.filter(item => selected.includes(item.lesson)).map(item => ({
    q: item.q,
    correct: String(item.c[item.a]),
    wrong: item.c.filter((_, index) => index !== item.a).slice(0, 3).map(String)
  })).filter(item => item.wrong.length === 3);
  if (!questions.length) { classroomStatus('اختر درسًا واحدًا على الأقل يحتوي أسئلة صالحة.'); return; }
  const bank = { name: `أسئلة الصف الذكي (${questions.length})`, raw: 'مستورد من دروس الصف الذكي', questions };
  banks.push(bank); localStorage.setItem('mfd_banks', JSON.stringify(banks));
  selectBank(banks.length - 1); renderBanksList();
  classroomStatus(`تم إنشاء البنك وتنشيطه: ${questions.length} سؤالًا ✓`);
}
window.addEventListener('message', event => {
  if (event.source !== window.parent || !/^https:\/\/(www\.)?namthaja\.app$/.test(event.origin)) return;
  if ((event.data || {}).type === 'fire_questions') receiveClassroomQuestions(event.data);
});
const bankList = document.getElementById('banks-display-list');
if (bankList) {
  const panel = document.createElement('div');
  panel.style.cssText = 'margin:12px 0;padding:12px;border:1px solid #444;border-radius:10px;text-align:right';
  panel.innerHTML = '<button class="btn btn-success btn-small" id="classroom-import-button">📚 استيراد أسئلة الدروس من الصف الذكي</button><p id="classroom-import-status" style="font-size:.85rem;color:#ccc;margin:8px 0 0">عند فتح اللعبة من تبويب الدرس في «الصف الذكي» تصل أسئلة المنهج هنا تلقائيًا.</p><div id="classroom-lessons" class="hidden" style="margin-top:10px"><div id="classroom-lesson-list" style="max-height:170px;overflow-y:auto;text-align:right"></div><button class="btn btn-small" id="classroom-create-bank" style="margin-top:10px">إنشاء بنك من الدروس المحددة</button></div>';
  bankList.before(panel);
  document.getElementById('classroom-import-button').addEventListener('click', requestClassroomQuestions);
  document.getElementById('classroom-create-bank').addEventListener('click', importSelectedClassroomLessons);
}
if (window.parent !== window) setTimeout(requestClassroomQuestions, 500);
