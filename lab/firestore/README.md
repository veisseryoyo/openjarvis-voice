# Saved memory rules test

Use a disposable Firebase Firestore Emulator on a development computer. Do not
run this against a real project. It applies the checkout's `firestore.rules`
to the local emulator, uses fixture accounts and notes, and checks what is
allowed and denied. It does not test Google sign-in or change deployed rules.
The lab is excluded from the app and the Docker build.

With Node 24 and Firebase CLI set up for the emulator, from the project root:

```sh
npm ci --prefix lab/firestore
firebase emulators:start --only firestore --project demo-openjarvis
```

Then in a second terminal run:

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:8998 node --test --test-force-exit tests/firestore-rules.mjs
```

The runner requires the literal loopback address and uses only
`demo-openjarvis`, independently of any active CLI account. For a different
local port, change both the emulator config and the port in the runner
command. Stop your disposable emulator when done.

The test checks owner create/read/list/delete, rejects cross-account and
anonymous access, and rejects overwrites, invalid sizes, unsupported fields,
invalid timestamps and paths outside saved memory. It also runs the same
server-side order and limit used in the browser: only four recent notes
are returned, a second account is denied, and deleting the most recent
note removes it from that list. The inspected release ran
against Firestore Emulator 1.19.8 with no outside network during the test.
Live account sign-in, persistence on actual devices and production rules
remain separate checks.
