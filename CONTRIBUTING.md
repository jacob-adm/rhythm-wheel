# Contributing

## Tests

```sh
npm ci
npx playwright install firefox webkit
npm test
```

The tests also need Google Chrome installed. On ARM64 Linux, add `chromium` to the
second command instead. They run in Chrome, Firefox and WebKit, and in Edge on Windows, and compare
what is drawn, written and played with a table of patterns kept separately from the page. They also
check the links, opening without a network, and that every rhythm is listed in `SOURCES.md`.

## Correcting or adding a rhythm

Corrections from people who play or dance these rhythms are welcome, as an issue or a pull request.
A changed or new rhythm needs three things.

1. The pattern in `site/index.html`.
2. The same pattern written by hand in the table in `tests/wheel.spec.js`, not copied from the page.
3. Its source in `SOURCES.md`, with what was simplified and what has no direct source.

## Contributing

Changes reach `main` only through pull requests.

1. Fork the repository and create a branch.
2. Make the change with a test that fails without it, then run `npm test`.
3. Open a pull request against `main`. CI runs the tests on Linux in all three browsers, and they
   must pass before merging. It also runs them on Windows, macOS and ARM64 Linux. Pull requests
   are merged with a merge commit.

Keep the page free of frameworks, build steps and requests to other sites.
