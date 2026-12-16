import { createUserKeyring, getPayAddressFromKeyring, isValidPayAddress } from '@anomaorg/anoma-app-sdk';

function validate(value) {
  return value.length <= 500 && isValidPayAddress(value);
}

export function sampleAddress() {
  return getPayAddressFromKeyring(createUserKeyring());
}

export async function checkAddress(input, confirmedInput = '') {
  const address = input.trim();
  const confirmed = confirmedInput.trim();
  if (!validate(address)) return { state: 'invalid' };
  if (confirmed && !validate(confirmed)) return { state: 'invalid-reference' };
  const bytes = new TextEncoder().encode(address);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const fingerprint = Array.from(new Uint8Array(digest, 0, 12), byte =>
    byte.toString(16).padStart(2, '0')).join('').toUpperCase().match(/.{6}/g).join(' ');

  if (!confirmed) return { state: 'valid', fingerprint };
  return { state: address === confirmed ? 'match' : 'mismatch', fingerprint };
}
