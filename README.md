# Playwright Project

This is a JavaScript Playwright automation structure for testers. It includes a sample end-to-end test, page object model, reusable fixtures, environment configuration, reporting, and a GitHub Actions CI workflow.

## Folder Structure

```text
playwright-project/
├── .github/
│   └── workflows/
│       └── playwright.yml
├── data/
│   └── test-users.json
├── fixtures/
│   └── test-fixtures.js
├── pages/
│   └── home.page.js
├── tests/
│   └── e2e/
│       └── home.spec.js
├── utils/
│   └── env.js
├── .env.example
├── .gitignore
├── package.json
├── playwright.config.js
└── README.md
```

## What Each Folder Is For

- `tests/e2e/`: Test files. Add user journeys and regression tests here.
- `pages/`: Page Object Model files. Store locators and page actions here.
- `fixtures/`: Reusable Playwright fixtures. Use this to share page objects, test setup, login sessions, and common test data.
- `utils/`: Helper functions, such as environment variable validation.
- `data/`: Static test data in JSON format.
- `.github/workflows/`: GitHub Actions CI/CD workflow files.
- `playwright.config.js`: Main Playwright configuration.

## Prerequisites

Install these before using the project:

- Node.js 18 or newer. Node.js 20 is recommended.
- npm, which is included with Node.js.
- Git, if you want to push this project to GitHub.

Check your versions:

```bash
node --version
npm --version
git --version
```

## Install This Project Locally

Go to the project folder:

```bash
cd playwright-project
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npm run install:browsers
```

Create your local environment file:

```bash
cp .env.example .env
```

Edit `.env` and set your application URL:

```text
BASE_URL=https://your-application-url.com
TEST_USERNAME=your_username
TEST_PASSWORD=your_password
```

Run all tests:

```bash
npm test
```

Run tests in headed mode:

```bash
npm run test:headed
```

Run tests with Playwright UI mode:

```bash
npm run test:ui
```

Debug tests:

```bash
npm run test:debug
```

Open the HTML test report:

```bash
npm run report
```

## Add Playwright To An Existing JavaScript Project

If you want to install this structure inside an existing project, copy these folders and files into your project root:

```text
tests/
pages/
fixtures/
utils/
data/
playwright.config.js
.env.example
.github/workflows/playwright.yml
```

Then install the required packages:

```bash
npm install --save-dev @playwright/test dotenv
```

Install browsers:

```bash
npx playwright install --with-deps
```

Add these scripts to your existing `package.json`:

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:ui": "playwright test --ui",
    "report:e2e": "playwright show-report"
  }
}
```

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Update `BASE_URL` in `.env` to point to the environment you want to test.

## Writing A New Test

Create a new spec file under `tests/e2e/`, for example:

```text
tests/e2e/login.spec.js
```

Example:

```javascript
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login', () => {
  test('allows a valid user to log in', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(process.env.TEST_USERNAME);
    await page.getByLabel('Password').fill(process.env.TEST_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Dashboard')).toBeVisible();
  });
});
```

## Page Object Pattern

Place page locators and actions in the `pages/` folder. This keeps tests readable and easier to maintain.

Example:

```javascript
class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async open() {
    await this.page.goto('/login');
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { LoginPage };
```

## GitHub Actions CI/CD Setup

The workflow file is already included at:

```text
.github/workflows/playwright.yml
```

It runs when:

- Code is pushed to `main` or `master`.
- A pull request targets `main` or `master`.
- You manually start it from the GitHub Actions tab.

The workflow does this:

- Checks out the repository.
- Installs Node.js 20.
- Runs `npm ci`.
- Installs Playwright browsers.
- Runs `npx playwright test`.
- Uploads the HTML report and test result files as artifacts.

## Optional: Run CI in the Playwright Docker Container

If you want a more stable, preconfigured browser environment in GitHub Actions, you can run the job inside the official Playwright container image.

- Use an image tag that matches your `@playwright/test` version (see `package.json`).
- In container mode, you typically skip `npx playwright install` because browsers are already present.

Example (replace `vX.Y.Z-jammy` with your Playwright version):

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 60
    container:
      image: mcr.microsoft.com/playwright:vX.Y.Z-jammy
      options: --ipc=host
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
        env:
          PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: 1
      - run: npx playwright test
        env:
          BASE_URL: ${{ secrets.BASE_URL }}
          TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
```

## Configure GitHub Secrets

In GitHub, open your repository and go to:

```text
Settings > Secrets and variables > Actions > New repository secret
```

Add these secrets if your tests need them:

```text
BASE_URL
TEST_USERNAME
TEST_PASSWORD
```

Example values:

```text
BASE_URL=https://staging.your-application-url.com
TEST_USERNAME=qa_user
TEST_PASSWORD=your_password
```

Do not commit `.env` to Git. It is ignored by `.gitignore`.

## CI/CD Notes

For normal pull request validation, the included workflow is enough. It is CI because it validates tests automatically before code is merged.

For CD, you can run Playwright tests after deployment by triggering this workflow against a deployed environment URL. Common options:

- Run the workflow after a deployment job completes.
- Set `BASE_URL` to your staging or production URL through GitHub Secrets.
- Add this Playwright job as a required status check before merging pull requests.

Example deployment pipeline order:

```text
1. Build application
2. Deploy application to staging
3. Run Playwright tests against staging BASE_URL
4. Allow release or production deployment only if tests pass
```

## Useful Commands

```bash
npm test
npm run test:headed
npm run test:debug
npm run test:ui
npm run test:chrome
npm run test:firefox
npm run test:webkit
npm run report
```

## Recommended Tester Workflow

1. Create or update a page object in `pages/`.
2. Add test data in `data/` when needed.
3. Write the test in `tests/e2e/`.
4. Run locally with `npm test`.
5. Review failures with `npm run report`.
6. Push to GitHub and let GitHub Actions run the same tests in CI.
