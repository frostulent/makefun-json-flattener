# Fastest Nested JSON Flattener to Dotted CSV

Entry for the make.fun bounty of the same name. `main.ts` (plain JavaScript,
run by Node.js 22 as `node main.ts`) reads the single JSON file in
`$MAKEFUN_INPUT_DIR` (default `/input`), flattens each row's nested objects
into dotted column names, and writes the CSV table to the matching `.out`
file in `$MAKEFUN_OUTPUT_DIR` (default `/output`).

Format, per the bounty rules:

- Columns are every flattened field name across all rows, sorted in
  JavaScript's default string order (UTF-16 code units).
- Arrays are cells holding their compact `JSON.stringify` text; `null` and
  missing fields are empty cells (a `null` still names its column); an empty
  object names no column.
- A field is quoted exactly when it holds a comma, a double quote, LF or CR,
  with inner quotes doubled. Lines end with LF, including the last.
- A dotted key (`"a.b"`) and the nested path `a.b` name the same column.

Approach: one `JSON.parse`, one recursive walk collecting columns (in a
null-prototype registry keyed by dotted name) and each row's converted,
pre-quoted cells as flat index/cell pairs, then rows are assembled in sorted
column order by fill-and-join and written in a single write. Variants tried
and measured slower locally: a path trie, regex quote checks, gap-filling
sparse rows, chunked writes, and a hand-written JSON scanner was already
known slower from the rules' own timings.

Tests: `node test.mjs` covers the boundary cases; the kit's five public
examples were also verified byte for byte.

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/frostulent/makefun-json-flattener/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/frostulent/makefun-json-flattener/reward.svg)
