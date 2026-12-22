const topic = document.querySelector('#topic');
const draft = document.querySelector('#draft');
const prepare = document.querySelector('#prepare');
const message = document.querySelector('#message');
const edits = new Map();
function showPrompt() {
  const [name, description, starter] = offers[topic.value];
  document.querySelector('#offer').textContent = name;
  document.querySelector('#prompt').textContent = description;
  message.value = edits.get(name) ?? ('I’d like to discuss ' + name + ' with AIbyML SG.\n\n' + 'Here is my situation: ');
  updateEmail();
}
message.oninput = () => { edits.set(offers[topic.value][0], message.value); updateEmail(); };
prepare.onclick = () => {
  draft.hidden = !draft.hidden;
  prepare.setAttribute('aria-expanded', String(!draft.hidden));
  prepare.textContent = draft.hidden ? 'Prepare an enquiry →' : 'Hide draft ↑';
  if (!draft.hidden) { message.focus(); startVerification(); }
};
topic.onchange = showPrompt;
showPrompt();

// Keep final values available without scripting and to assistive technology.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const counter = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    counter.disconnect();
    for (const value of entry.target.querySelectorAll('dd')) {
      const label = value.textContent;
      const total = parseInt(label, 10);
      const suffix = label.slice(String(total).length);
      const digits = document.createElement('span');
      digits.style.font = 'inherit';
      digits.setAttribute('aria-hidden', 'true');
      value.setAttribute('aria-label', label);
      value.replaceChildren(digits);
      const start = performance.now();
      function count(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 850));
        digits.textContent = Math.round(total * (1 - (1 - t) ** 3)) + suffix;
        if (t < 1) requestAnimationFrame(count);
        else value.textContent = label;
      }
      requestAnimationFrame(count);
    }
  }, {threshold: 0.3});
  counter.observe(document.querySelector('.metrics'));
}

// On wide screens keep the questions visible alongside the selected decision.
const guide = document.querySelector('.decision-guide');
const stages = guide.querySelector('.stages');
const steps = [...stages.querySelectorAll('details')];
const wide = matchMedia('(min-width:801px)');
const choices = document.createElement('div');
choices.className = 'decision-list';
const panel = document.createElement('div');
panel.className = 'decision-panel';
panel.id = 'decision';
panel.setAttribute('aria-live', 'polite');
function selectStep(step) {
  const heading = document.createElement('h3');
  heading.textContent = step.querySelector('b').textContent;
  panel.replaceChildren(heading, ...[...step.children].slice(1).map(item => item.cloneNode(true)));
  steps.forEach((item, index) => {
    choices.children[index].setAttribute('aria-pressed', String(item === step));
    item.open = item === step;
  });
}
steps.forEach(step => {
  const summary = step.querySelector('summary');
  const button = document.createElement('button');
  const phase = document.createElement('small');
  phase.textContent = summary.firstChild.textContent;
  button.append(phase, summary.querySelector('b').textContent);
  button.setAttribute('aria-controls', panel.id);
  button.onclick = () => selectStep(step);
  choices.append(button);
});
function layoutGuide() {
  if (wide.matches) {
    selectStep(steps.find(step => step.open) || steps[0]);
    guide.replaceChildren(choices, panel);
  } else {
    guide.replaceChildren(stages);
  }
}
wide.addEventListener('change', layoutGuide);
layoutGuide();

// Route service enquiries to the existing local draft without sending data.
function openEnquiry() {
  const key = enquiryKey(location.hash);
  if (!Object.hasOwn(offers, key)) return;
  topic.value = key;
  showPrompt();
  document.querySelector('#contact').scrollIntoView();
}
document.querySelector('a[href="#enquire-transformation"]').addEventListener('click', event => {
  if (location.hash === event.currentTarget.hash) openEnquiry();
});
window.addEventListener('hashchange', openEnquiry);
openEnquiry();
