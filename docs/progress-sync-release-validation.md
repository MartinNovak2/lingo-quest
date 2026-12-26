# Progress sync release safeguards

- One immutable legacy baseline is accepted per account.
- Clean devices download the existing account ledger.
- Devices with separate guest progress pause sync and retain their local save until a safe, explicit import workflow exists.
- Event IDs remain stable across retries; debits and credits are append-only events.
- `npm test` includes the progress-sync regression suite.
