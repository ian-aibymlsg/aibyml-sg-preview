const subjects = {
  general: ['Finding the right starting point', 'Outline the decision you face. We can explore which type of support fits your team.', 'What decision are you facing?'],
  ...offers
};
const subject = document.querySelector('#subject');
const context = document.querySelector('#context');
const timing = document.querySelector('#timing');
const preview = document.querySelector('#preview');
const draft = document.querySelector('#draft');
const message = document.querySelector('#message');
const feedback = document.querySelector('#status');
const notes = new Map();
let current;
function closeDraft() {
  draft.hidden = true;
  preview.setAttribute('aria-expanded', 'false');
  preview.textContent = 'Preview enquiry →';
  feedback.textContent = '';
  message.value = '';
}
function selectTopic() {
  if (current) notes.set(current, [context.value, timing.value]);
  const key = enquiryKey(location.hash);
  current = Object.hasOwn(subjects, key) ? key : 'general';
  subject.value = current;
  const [title, description, question] = subjects[current];
  document.querySelector('#offer').textContent = title;
  document.querySelector('#description').textContent = description;
  document.querySelector('#question').textContent = question;
  [context.value, timing.value] = notes.get(current) || ['', ''];
  context.setCustomValidity('');
  closeDraft();
}
subject.onchange = () => {
  history.replaceState(null, '', '#' + subject.value);
  selectTopic();
};
window.addEventListener('hashchange', selectTopic);
selectTopic();
timing.oninput = closeDraft;
context.oninput = () => { context.setCustomValidity(''); closeDraft(); };
preview.onclick = () => {
  if (!draft.hidden) return closeDraft();
  context.setCustomValidity(context.value.trim() ? '' : 'Please describe your situation before previewing.');
  if (!context.reportValidity()) return;
  const date = timing.value.trim();
  message.value = ['Hello AIbyML SG,', 'I’d like to discuss ' + subject.selectedOptions[0].textContent.toLowerCase().replace(/\bai\b/g, 'AI') + '.', context.value.trim(), date && 'Decision deadline: ' + date].filter(Boolean).join('\n\n');
  draft.hidden = false;
  preview.setAttribute('aria-expanded', 'true');
  preview.textContent = 'Hide preview ↑';
  message.focus();
};
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    feedback.textContent = 'Draft copied. Nothing has been sent.';
  } catch {
    message.select();
    feedback.textContent = 'Copy the selected draft using your device’s copy command.';
  }
};
