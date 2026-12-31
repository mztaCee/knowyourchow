
# KURCH — KnowYourChow

## Technical Documentation

**Tagline:** Know what you eat. Know where it comes from.

**Industry:** Agri-tech / Food loss reduction

**Network:** Stellar Testnet

**Project status:** Hackathon MVP built, deployed and submitted.

---

## 1. Overview

KURCH is a food traceability and safety platform designed to help supply-chain participants record food-batch journeys, allow consumers to inspect available product history, and support reporting and communication of potential food-safety incidents.

The MVP combines a React web application, Supabase operational data storage, QR-powered public product passports, SHA-256 batch fingerprinting and Stellar Soroban smart-contract integration.

## 2. Project Links

- Live application: https://knowyourchow.vercel.app/
- GitHub: https://github.com/mztaCee/knowyourchow
- Demo video: https://youtu.be/cadrxc7Q7r8

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Database and authentication | Supabase |
| Blockchain | Stellar Testnet |
| Smart contracts | Soroban / Rust |
| Wallet integration | Varial SDK |
| Data integrity | SHA-256 |
| QR codes | qrcode.react |
| Hosting | Vercel |

## 4. System Architecture

KURCH uses a hybrid on-chain/off-chain architecture.

1. The React frontend provides the application interface.
2. Supabase stores operational records and authentication data.
3. SHA-256 generates a fingerprint from selected batch fields.
4. Varial supports wallet connection and transaction signing.
5. A Soroban smart contract records the batch identifier and fingerprint on Stellar Testnet.
6. Public product passports display available batch information and blockchain verification results.

Detailed supply-chain information remains off-chain in Supabase. The blockchain stores a tamper-evident reference for selected batch data.

## 5. Core Features

### Batch Registration
Operators register food batches with product details, origin, quantity, harvest date and destination.

### Supply-chain Tracking
Participants record events such as:
- Collected from farm
- In transit
- Received at destination

### QR Product Passports
Each batch can have a QR code linking to its public product passport.

### Blockchain Verification
KURCH generates a SHA-256 fingerprint and registers it alongside the batch identifier through a Soroban contract.

### Food-safety Incident Reporting
Users can submit reports associated with specific batches.

### Incident Administration
Administrators review reports, update their status and control public visibility.

## 6. Demonstration Scenario

The initial demonstration follows a 100 kg tomato batch moving from Kano through Kaduna to Abuja, Nigeria.

The demonstration illustrates batch registration, supply-chain tracking, public passport access and blockchain fingerprint verification.

This is demonstration data, not independently audited proof of physical product movement.

## 7. Stellar Deployment

**Network:** Stellar Testnet

**Soroban Contract ID:**

`CD225CQBYR3E77ZFNR5PHZXFWSUBSJLQSQUQCAIEUKYCEJC3W3MGAB3L`

[View contract on Stellar Expert](https://stellar.expert/explorer/testnet/contract/CD225CQBYR3E77ZFNR5PHZXFWSUBSJLQSQUQCAIEUKYCEJC3W3MGAB3L)

**Successful transaction:**

`72a1e2e80547d020a8d53caf4c5dd7e80e0431effe15e2bbcd2fea278c05bac0`

[View transaction on Stellar Expert](https://stellar.expert/explorer/testnet/tx/72a1e2e80547d020a8d53caf4c5dd7e80e0431effe15e2bbcd2fea278c05bac0)

The recorded transaction successfully executed the `register_batch` contract method.

## 8. Database Structure

The known Supabase tables are:

| Table | Purpose |
|---|---|
| batches | Stores food-batch records |
| supply_chain_events | Stores supply-chain journey events |
| incident_reports | Stores food-safety incident reports |

Exact columns and constraints should be checked against the live Supabase schema.

## 9. Local Development

From the frontend directory containing `package.json`:

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

Check the current build output before deployment. Earlier development encountered TypeScript type-only import issues in generated client code.

## 10. Security Considerations

- Keep private keys, wallet secrets and credentials out of source control.
- Never expose Supabase service-role keys in frontend code.
- Apply and test Supabase Row Level Security.
- Enforce administrator permissions on the backend.
- Validate user-submitted information.
- Handle blockchain transaction failures and pending states.
- Minimise personal information exposed through public passports.

## 11. Limitations

The current MVP operates on Stellar Testnet.

Blockchain fingerprint matching does not independently prove that the original data was truthful.

The current implementation does not establish continuous IoT monitoring, laboratory food-safety testing, independently audited physical provenance or regulatory certification.

Reported incidents should not be presented as confirmed contamination without appropriate evidence.

## 12. Future Development

1. Improve application security and access controls.
2. Expand automated testing.
3. Improve database documentation.
4. Redesign the landing page and dashboard using Penpot.
5. Improve public product passports.
6. Conduct usability testing with supply-chain participants.
7. Evaluate production readiness after further validation.

---

*Technical documentation for KURCH — KnowYourChow. Updated 31 December 2026.*
