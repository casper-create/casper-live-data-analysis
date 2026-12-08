# CASPER v0.6.9 — Video workflow alignment

This release continues from v0.6.8 and uses the supplied 19.6-second reference video as the UI workflow target.

## Changes
- Renamed the combined Premium start action to **Run Nexora AI**. It starts the four Premium specialist engines together after validating the live feed, Deriv sign-in/account selection, per-card settings, selected markets, and combined base-stake affordability.
- The central **Scanning the market** overlay remains visible while one or more engines are actively scanning and identifies the running engines. It closes after all engines stop once market history is ready.
- The existing live terminal feed, individual engine stop/reset controls, transaction drawer, actual Deriv contract handling, payout-reference gate, and risk limits are retained.

## Important
The reference video demonstrates a configuration and scanning presentation. It does not establish profitable results or prove any live trade execution. Validate on a Deriv Demo account first. No simulated trades, fabricated payouts, or guaranteed-profit claims are introduced.
