import { initSdk } from '@anomaorg/anoma-app-sdk';
import { checkAddress, sampleAddress } from './addresses.js';
import './style.css';

const byId = id => document.getElementById(id);
const form = byId('check');
const address = byId('address');
const reference = byId('reference');
const sample = byId('sample');
const submit = byId('submit');
const status = byId('status');
const detail = byId('detail');
const fingerprintBox = byId('fingerprint-box');
const fingerprint = byId('fingerprint');
const copyStatus = byId('copy-status');
const result = byId('result');
let revision = 0;
let demo = false;
const outcomes = {
  invalid: ['Invalid address', 'Paste the full AnomaPay address again. The format or checksum failed.'],
  'invalid-reference': ['Confirmed address is invalid', 'Ask the recipient to confirm the full address again.'],
  valid: ['Valid format', 'The checksum passed. Confirm who controls this address before sending.'],
  match: ['Addresses match', 'Both validated addresses are identical. This check cannot prove who controls them.'],
  mismatch: ['Addresses differ', 'Both addresses are valid, but they point to different destinations. Resolve the discrepancy before sending.'],
};

function show(state, title, description, code = '') {
  result.dataset.state = state;
  status.textContent = title;
  detail.textContent = description;
  fingerprint.textContent = code;
  fingerprintBox.hidden = !code;
  copyStatus.textContent = '';
}

async function runCheck() {
  const current = ++revision;
  try {
    const { state, fingerprint: code } = await checkAddress(address.value, reference.value);
    if (current !== revision) return;
    const [title, description] = outcomes[state];
    show(state, title, demo ? `${description} Sample only. Never send to these addresses.` : description, code);
  } catch {
    if (current === revision) show('invalid', 'Check unavailable', 'Reload and try again over HTTPS or localhost.');
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  void runCheck();
});
form.addEventListener('input', () => {
  revision += 1;
  show('idle', 'Ready to check', 'Run the check again after editing an address.');
});
form.addEventListener('reset', () => {
  revision += 1;
  demo = false;
  show('idle', 'Ready to check', 'Paste an address or try a sample.');
});
sample.addEventListener('click', () => {
  demo = true;
  address.value = sampleAddress();
  reference.value = address.value;
  void runCheck();
});
byId('copy').addEventListener('click', async () => {
  const current = revision;
  try {
    await navigator.clipboard.writeText(fingerprint.textContent);
    if (current === revision) copyStatus.textContent = 'Fingerprint copied.';
  } catch {
    if (current === revision) copyStatus.textContent = 'Select and copy the fingerprint manually.';
  }
});

try {
  await initSdk();
  show('idle', 'Ready to check', 'Paste an address or try a sample.');
  sample.disabled = false;
  submit.disabled = false;
} catch {
  show('invalid', 'Could not load the checker', 'Reload the page to retry.');
}
