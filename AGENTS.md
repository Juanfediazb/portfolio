# AGENTS.md

Rules for AI agents working in this repository.

## Focus

- Work on code and documentation only.
- Do not create tests, test files, test frameworks, test configuration, or test
  scripts. The project does not ship a test suite.
- Do not write code comments of any kind: no line comments, block comments,
  JSDoc, docstrings, banner headers, or commented out code. Name things well and
  let the code explain itself.
- Documentation is part of the work: update `README.md` and `docs/style.md` when
  a command, route, file, or convention changes.

## No tests

- Do not add a `test/` or `tests/` directory, `*.test.js` files, `*.spec.js`
  files, or any test runner to `package.json`.
- If a change needs checking, read the code, run `pnpm build`, open the page, and
  check it by hand with Lighthouse at 390px wide.

## Documentation

- `README.md`: how to run, build, and ship the site, and what each file does.
- `docs/style.md`: why the site looks and reads the way it does, and how to
  change it without breaking a rule.

## Conventions

- No runtime dependencies. `index.js` and the browser code use only the
  platform.
- Copy rules: no hyphens inside sentences, sentence case headings, no clichés,
  second person, active voice.
- Commit messages start with a bracketed verb: `[ADD]`, `[CHANGE]`, `[FIX]`.
