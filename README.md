# makefun-iban-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Baron0224/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Baron0224/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A single-pass IBAN validator for Node 22. It reads the one file in `/input`, checks every line as an IBAN (spaces stripped, upper-cased, length 15-34, ISO 13616 mod-97), and writes `<CC> VALID` or `<CC> INVALID` per line to `/output`. The hot loop is one 256-entry byte-table load per input byte: digits, letters, spaces, line feeds and UTF-8 continuation bytes are classified by table, mod-97 is folded through precomputed step tables with the first four characters held back and folded in at the end, and the first pattern violation ends the line early. Output bytes go straight into a preallocated buffer — no per-line strings or allocations. On 100k mixed lines it runs about twice as fast end-to-end as a regex + BigInt baseline, far under the 1.9 s per-test cap.

## Run it

```bash
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out`.

<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
