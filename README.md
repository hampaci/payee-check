# Payee Check

Payee Check helps someone new to AnomaPay check a recipient address before sending on BNB Smart Chain. The app validates the checksum with Anoma's official SDK, checks equality against a second address from a trusted channel, and creates a short, comparable SHA-256 fingerprint.

## Run locally

Use Node.js 22 or later. Run `npm ci`, then `npm run dev`. Open the localhost URL Vite prints and select **Try a sample**. Use `npm test` for the SDK-backed tests and `npm run build` for the static site.

To try it with your recipient, paste the Pay Address from the payment instructions. Ask the recipient to confirm their address through a separately trusted channel and paste that copy into the second field. Review the result and open the official AnomaPay app to select BNB Smart Chain, the asset, and the amount.

Sample addresses are generated for the demo with disposable keys. Never send funds to them. All input and comparison remain in the browser. The app does not connect to a wallet, store addresses, generate payment requests, or submit transfers. A fingerprint confirms equality with a reference you already trust. It cannot identify an owner or detect an attacker who controls both channels.

The app uses the current Base58 Pay Address codec in Anoma App SDK 2.0.1. Shielding, spending, and unshielding happen in AnomaPay. For visibility at those stages, see the [AnomaPay privacy guide](https://docs.anoma.net/anoma-pay-privacy-guarantees).

Built for the AnomaPay track of the BNB Privacy Hackathon with AI assistance.
