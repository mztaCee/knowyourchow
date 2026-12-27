# KURCH — KnowYourChow

**Know what you eat. Know where it comes from.**

KURCH is a blockchain-powered food traceability and safety platform built on **Stellar**. It helps food supply-chain participants record product journeys, allows consumers to verify product history, and supports targeted food-safety incident reporting and recalls.

**Live application:** https://knowyourchow.vercel.app/  
**GitHub repository:** https://github.com/mztaCee/knowyourchow

---

## The Problem

Food supply chains can involve multiple farmers, transporters, distributors and retailers. When product records are fragmented or difficult to verify, consumers have limited visibility into where their food came from.

When a potential food-safety issue occurs, identifying affected batches and communicating relevant information can also be difficult.

## Our Solution

KURCH provides a digital traceability system that connects food batches to their supply-chain history and uses Stellar blockchain verification to help detect changes to registered batch records.

The platform combines operational record management with tamper-evident verification and controlled public incident disclosure.

## How It Works

1. **Register a food batch:** An authorised operator records product details, origin, quantity, harvest date and destination.
2. **Generate a fingerprint:** KURCH creates a SHA-256 fingerprint from the batch data.
3. **Record on Stellar:** With a connected Varial wallet, the fingerprint and batch identifier are registered through a Soroban smart contract on Stellar Testnet.
4. **Track the journey:** Supply-chain participants record events such as farm collection, transit and destination receipt.
5. **Verify product history:** A consumer can scan a batch QR code or open its public passport to inspect available traceability information.
6. **Report and manage incidents:** Operators can submit food-safety reports. Administrators review reports and control whether an incident is approved for public display.

## Demonstration Scenario

Our initial demonstration follows tomatoes moving from **Kano to Abuja, Nigeria**.

The journey illustrates how a batch can be registered, tracked through supply-chain events, checked against its blockchain fingerprint and made accessible through a public product passport.

**Example public passport:**

https://knowyourchow.vercel.app/?batch=KURC-1798124085458

## Key Features

- Food batch registration and record management.
- Supply-chain event tracking.
- QR-code generation and public product passports.
- SHA-256 batch fingerprint generation.
- Stellar Soroban Testnet registration and verification.
- Varial wallet connection and transaction signing.
- Food-safety incident reporting.
- Administrator review and approval of public incident alerts.
- Role-based operator and administrator permissions.
- Responsive web interface.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Database and authentication | Supabase |
| Blockchain | Stellar Testnet |
| Smart contracts | Soroban / Rust |
| Blockchain SDK | Stellar JavaScript SDK |
| Wallet integration | Varial SDK |
| Data integrity | SHA-256 |
| QR codes | qrcode.react |
| Hosting | Vercel |

## Stellar Testnet Deployment & Transaction Proof

KURCH integrates with the Stellar Soroban smart contract on Stellar Testnet.

**Deployed Contract ID**

`CD225CQBYR3E77ZFNR5PHZXFWSUBSJLQSQUQCAIEUKYCEJC3W3MGAB3L`

[View deployed contract on Stellar Expert](https://stellar.expert/explorer/testnet/contract/CD225CQBYR3E77ZFNR5PHZXFWSUBSJLQSQUQCAIEUKYCEJC3W3MGAB3L)

**Verified Transaction**

Transaction Hash:

`72a1e2e80547d020a8d53caf4c5dd7e80e0431effe15e2bbcd2fea278c05bac0`

[View successful transaction on Stellar Expert](https://stellar.expert/explorer/testnet/tx/72a1e2e80547d020a8d53caf4c5dd7e80e0431effe15e2bbcd2fea278c05bac0)

The transaction successfully executed the `register_batch` contract method. The Soroban RPC returned `SUCCESS`, with a contract return value of `true`.

**On-chain data:** KURCH records the batch ID and SHA-256 fingerprint on Stellar. Operational supply-chain information remains in Supabase.


## Architecture

KURCH uses a hybrid architecture:

- **React frontend:** Provides the landing page, operator dashboard, batch registration,