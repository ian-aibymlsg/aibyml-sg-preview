// Shared by the homepage draft and dedicated Contact page.
const offers = {
  'enquire-strategy': ['Enterprise AI Readiness & Governance Assessment', 'Compare investment options, assign decision authority and identify safeguards to test.', 'Which investment or governance decision are you facing?'],
  'enquire-transformation': ['Agentic AI Co-Creation & Transformation Programme', 'Choose a workflow to prototype, test human oversight and plan a controlled rollout.', 'Which workflow would you like to redesign or scale?'],
  'enquire-capability': ['AI Workforce & Curriculum Transformation Programme', 'Map changing roles to practical training, workplace exercises and assessments.', 'What should your team or learners be able to do?'],
  'enquire-leadership': ['Fractional AI Leadership', 'Coordinate investment, delivery, oversight and skills across departments with a senior adviser.', 'Where does your leadership team need ongoing guidance?'],
  partnerships: ['Partnerships', 'Identify a shared problem, each partner’s contribution and how to assess a joint pilot.', 'What would you like to develop together?']
};
function enquiryKey(hash) {
  const key = hash.slice(1);
  return key === 'enquire-governance' ? 'enquire-strategy' : key;
}

function updateEmail() {
  const link = document.querySelector('#email-draft');
  const text = document.querySelector('#message').value;
  const title = document.querySelector('#topic,#subject').selectedOptions[0].textContent;
  document.querySelector('#status').textContent = '';
  link.href = 'mailto:askus@aibyml.sg?subject=' + encodeURIComponent('AIbyML SG enquiry — ' + title)
    + '&body=' + encodeURIComponent(text.replaceAll('\n', '\r\n'));
}
document.querySelector('#email-draft').onclick = event => {
  const field = document.querySelector('#message');
  if (!field.value.trim()) {
    event.preventDefault();
    field.focus();
    document.querySelector('#status').textContent = 'Please enter your enquiry first.';
  }
};
document.querySelector('#copy').onclick = async () => {
  const field = document.querySelector('#message');
  const status = document.querySelector('#status');
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = 'Draft copied. Paste it into an email to askus@aibyml.sg.';
  } catch {
    field.select();
    status.textContent = 'Copy the selected text and email askus@aibyml.sg.';
  }
};

const sendForm = document.querySelector('#send-form');
const sendButton = sendForm.querySelector('button');
const deliveryStatus = document.querySelector('#status');
const fallback = 'You can also use your email app or copy your draft.';
let widgetId;
let loadingVerification = false;

function startVerification() {
  if (widgetId !== undefined || loadingVerification) return;
  loadingVerification = true;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onerror = () => {
    loadingVerification = false;
    deliveryStatus.textContent = 'Verification could not load. ' + fallback;
  };
  script.onload = () => window.turnstile.ready(() => {
    widgetId = window.turnstile.render('#verification', {
      sitekey: '0x4AAAAAAG8ILva7nxcIfrBz',
      action: 'enquiry',
      size: document.querySelector('#verification').clientWidth < 310 ? 'compact' : 'normal',
      'error-callback': () => { deliveryStatus.textContent = 'Verification failed. ' + fallback; },
      'expired-callback': () => window.turnstile.reset(widgetId)
    });
  });
  document.head.append(script);
}

sendForm.onsubmit = async event => {
  event.preventDefault();
  if (sendButton.disabled) return;
  const value = selector => document.querySelector(selector).value.trim();
  const messageText = value('#message');
  if (!messageText || messageText.endsWith('Here is my situation:')) {
    deliveryStatus.textContent = 'Please describe your situation before sending.';
    document.querySelector('#message').focus();
    return;
  }
  const token = widgetId !== undefined && window.turnstile.getResponse(widgetId);
  if (!token) {
    startVerification();
    deliveryStatus.textContent = 'Complete the verification before sending. ' + fallback;
    return;
  }
  const payload = {
    name: value('#sender'), email: value('#reply'), organisation: value('#organisation'),
    topic: value('#topic,#subject'), message: messageText, token,
    consent: document.querySelector('#permission').checked
  };
  const controls = document.querySelectorAll('.brief input,.brief select,.brief textarea,.brief button');
  controls.forEach(control => control.disabled = true);
  deliveryStatus.textContent = 'Sending…';
  let accepted = false;
  try {
    const response = await fetch('https://aibyml-sg-enquiries.ian-ng-150.workers.dev/enquiry', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload), signal: AbortSignal.timeout(25000)
    });
    accepted = response.ok && (await response.json()).ok === true;
    deliveryStatus.textContent = accepted ? 'Thank you. Your enquiry has been sent to AIbyML SG.'
      : response.status === 403 ? 'Please complete verification again. ' + fallback
      : 'We could not confirm delivery. ' + fallback;
  } catch {
    deliveryStatus.textContent = 'Delivery could not be confirmed. ' + fallback;
  } finally {
    controls.forEach(control => control.disabled = false);
    if (accepted) {
      sendForm.reset();
      sendButton.disabled = true;
      sendButton.textContent = 'Enquiry sent ✓';
    }
    window.turnstile.reset(widgetId);
  }
};
document.querySelector('.brief').addEventListener('input', () => {
  if (sendButton.textContent === 'Enquiry sent ✓') {
    sendButton.disabled = false;
    sendButton.textContent = 'Send enquiry →';
    deliveryStatus.textContent = '';
  }
});
