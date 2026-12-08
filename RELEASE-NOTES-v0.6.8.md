# CASPER v0.6.8 — Matches accuracy, payout parity and tick continuity

## Source baseline
Built directly from the supplied `CASPER-Live-Data-Analysis-v0.6.7-REFERENCE-MATCH.zip`. Existing authentication, eight card definitions, transaction drawer, scanner controls, recovery modes and Deriv settlement handling are retained.

## Changes
- Preserves existing per-market tick objects when Deriv reconnects and refreshes `active_symbols`, rather than clearing each market's live history and tick sequence.
- Merges historical and already-arrived live ticks without collapsing distinct ticks that share the same Unix-second timestamp. Exact duplicate `(epoch, quote)` records are removed only.
- Marks market history ready only after at least 100 valid ticks are present; diagnostics now show the actual loaded count and readiness state.
- Adds a single bounded proposal queue shared by all cards and manual quote requests. It serializes quote requests, limits queue growth, and applies exponential backoff after Deriv rate-limit responses.
- Makes Matches Printer's payout multiplier the live reference for automated cards. The reference is derived from a genuine Deriv DIGITMATCH proposal (`payout / ask_price`) for the same market and stake, cached briefly and invalidated when its predicted digit changes.
- Every other automated card compares its genuine live quote multiplier (`payout / ask_price`) with the fresh Matches reference. Quotes below the reference are rejected. No payout is edited, simulated or hardcoded. Manual trading remains unchanged.
- Requires Matches Printer to demonstrate at least 100 walk-forward forecasts and a 95% Wilson lower confidence bound above the 10% random baseline before it can trade or supply a payout reference. Its existing conditional-observation gate remains in place.
- Keeps all eight specialist trading methods and contract types unchanged. Auto Switcher remains pinned to its manually selected market and Rise/Fall only.

## Important operating limits
- The Matches accuracy gate is an evidence filter, not a promise of future accuracy. If the model does not clear it on a market, automated cards using that market's payout reference will wait rather than trade without a verified reference.
- A payout multiplier is total quoted payout divided by quoted stake. It does not establish positive expected value; each card still has its own walk-forward and payout-adjusted EV gates.
- Proposal serialization may reduce quote throughput compared with uncontrolled parallel requests. This is intentional protection against Deriv proposal rate limits. Real throughput depends on Deriv, the network and account limits.
- Passing local tests does not verify live Deriv connectivity, quote availability, buy execution or profitability. Validate on a Deriv Demo account first.
