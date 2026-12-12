# Contributing to EduPay

EduPay is an independent open-source project built on Stellar. Contributions
are welcome, whether that's a bug fix, a new feature, or an improvement to
the docs.

## Getting set up

See the [README](./README.md#quick-start) for frontend setup and
[backend/README.md](./backend/README.md) for the API, including how to run
its test suite.

## Making a change

1. Fork the repo and create a branch from `main`.
2. Make your change. Keep commits focused — one logical change per commit.
3. If you touched the backend, run `npm test --workspace backend` (and
   `npm run test:integration` if your change affects Stellar integration).
4. Open a pull request describing what changed and why. CI runs
   automatically on every PR.

## Reporting issues

Open an issue describing the problem or suggestion. Issues tagged
`good-first-issue` are a good place to start if you're new to the project.

## Code of conduct

Be respectful. Disagreements about code and design are fine; personal
attacks aren't.
