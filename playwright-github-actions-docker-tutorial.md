# Tutorial: Running Playwright Tests with GitHub Actions and Docker

This guide walks through setting up a CI/CD pipeline to run Playwright tests remotely using GitHub Actions, eventually migrating the environment to a Docker container for increased stability.

---

## Step 1: Initialize Your GitHub Repository

1. **Create a new repository** on GitHub, for example: `playwright-first-test`.
2. **Clone the repository** to your local machine using SSH or HTTPS.
3. Open the folder in **Visual Studio Code**.

## Step 2: Set Up Playwright Locally

1. In your terminal, run the following command to initialize Playwright:

   ```bash
   npm init playwright@latest
   ```

2. **Configuration choices:**

   - Select **TypeScript**.
   - Name your tests folder, for example: `tests`.
   - Choose **Yes** when asked to add a GitHub Actions workflow.
   - Install Playwright browsers when prompted.

3. Verify that an `example.spec.ts` test file and a `.github/workflows/playwright.yml` file were created.

## Step 3: Configure the Basic GitHub Actions Workflow

Open `.github/workflows/playwright.yml` and review the default configuration:

- **Triggers (`on`)**: Set to run on `push` and `pull_request` for the `main` or `master` branch.
- **Optional manual runs**: Add `workflow_dispatch` so you can run CI from the Actions tab without a code change.
- **System (`runs-on`)**: Defaults to `ubuntu-latest`.
- **Steps:**
  - **Checkout code**: Uses `actions/checkout@v4`.
  - **Setup Node.js**: Uses `actions/setup-node@v4` (typically Node 20 in CI).
  - **Install dependencies**: Prefer `npm ci` for reproducible CI installs.
  - **Install Playwright browsers**: `npx playwright install --with-deps` (runner mode).
  - **Run tests**: `npx playwright test` (optionally using secrets for `BASE_URL`, credentials, etc.).
  - **Upload artifacts**: Save `playwright-report/` and (optionally) `test-results/` for debugging.

### Recommended workflow (runner mode)

```yaml
name: Playwright Tests

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      - name: Run tests
        run: npx playwright test
        env:
          BASE_URL: ${{ secrets.BASE_URL }}
          TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
      - name: Upload HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-test-results
          path: test-results/
          retention-days: 14
```

## Step 4: Push to GitHub and Verify

1. Run tests locally first to ensure they pass:

   ```bash
   npx playwright test
   ```

2. **Commit your changes:**

   ```bash
   git add .
   git commit -m "Initial Playwright setup"
   git push origin main
   ```

3. Go to the **Actions** tab in your GitHub repository to watch the logs as the test runs remotely.

## Step 5: View Test Reports and Failures

1. If a test fails, GitHub Actions will mark the job as red.
2. Scroll down to the **Artifacts** section of the finished action to download the `playwright-report`.
3. Extract the ZIP and open `index.html` to see detailed logs and failure reasons, such as missing elements or failed assertions.

## Step 5.1: Configure GitHub Secrets (if your tests need them)

If your test suite uses environment variables (like `BASE_URL` or credentials), set them as repository secrets:

```text
Settings > Secrets and variables > Actions > New repository secret
```

Common secrets:

```text
BASE_URL
TEST_USERNAME
TEST_PASSWORD
```

## Step 6: Integrate Docker for Stability

Running tests directly on the Ubuntu runner can sometimes lead to environment inconsistencies. Using the official Playwright Docker container ensures a stable, pre-configured environment.

1. Modify your `playwright.yml` to include the `container` property under your job.

   - Use an image tag that matches your Playwright version (check with `npm ls @playwright/test`).
   - If you see Chromium crashes in CI, consider adding `options: --ipc=host` for more stable shared memory behavior.

   ```yaml
   jobs:
     test:
       timeout-minutes: 60
       runs-on: ubuntu-latest
       container:
         image: mcr.microsoft.com/playwright:vX.Y.Z-jammy # Use the version matching your Playwright install
         options: --ipc=host
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 20
             cache: npm
         - name: Install dependencies
           run: npm ci
           env:
             PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: 1
         - name: Run Playwright tests
           run: npx playwright test
           env:
             BASE_URL: ${{ secrets.BASE_URL }}
             TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
             TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
   ```

2. **Note:** When using the official Playwright Docker image, you typically **skip** `npx playwright install` because browsers are already present in the container.

## Step 7: Final Push

1. Commit the updated YAML file.
2. Push to GitHub:

   ```bash
   git push origin main
   ```

3. The Actions log will now show GitHub **pulling the Docker image layers** before executing the tests.
