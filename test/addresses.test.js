import { initSdk } from '@anomaorg/anoma-app-sdk';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { checkAddress, sampleAddress } from '../src/addresses.js';

// The browser distribution initializes WASM with fetch; Node's fetch does not support file URLs.
const nativeFetch = globalThis.fetch;
const wasmUrl = new URL('../node_modules/@anomaorg/arm-bindings/generated/web/wasm-bindgen/index_bg.wasm', import.meta.url);
try {
  globalThis.fetch = async (input, options) => String(input) === wasmUrl.href
    ? new Response(await readFile(wasmUrl), { headers: { 'Content-Type': 'application/wasm' } })
    : nativeFetch(input, options);
  await initSdk();
} finally {
  globalThis.fetch = nativeFetch;
}
const address = sampleAddress();
const otherAddress = sampleAddress();

test('validates and fingerprints a real SDK Pay Address', async () => {
  const result = await checkAddress(`  ${address}\n`);
  assert.equal(result.state, 'valid');
  assert.match(result.fingerprint, /^([A-F0-9]{6} ){3}[A-F0-9]{6}$/);
  assert.deepEqual(result, await checkAddress(address));
});

test('distinguishes a match from two valid but different destinations', async () => {
  assert.equal((await checkAddress(address, address)).state, 'match');
  assert.equal((await checkAddress(address, otherAddress)).state, 'mismatch');
});

test('rejects an EVM address, a bad checksum, and an invalid reference', async () => {
  const modified = (address[0] === 'A' ? 'B' : 'A') + address.slice(1);
  assert.equal((await checkAddress('0x' + 'a'.repeat(40))).state, 'invalid');
  assert.equal((await checkAddress(modified)).state, 'invalid');
  assert.equal((await checkAddress(address, modified)).state, 'invalid-reference');
});
