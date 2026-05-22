const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Home page', () => {
  test('shows the expected title and heading', async ({ page, homePage }) => {
    await homePage.open();

    await expect(page).toHaveTitle(/Example Domain/);
    await expect(homePage.heading).toHaveText('Example Domain');
  });
});
