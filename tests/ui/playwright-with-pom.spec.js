const {test, expect} = require('@playwright/test');
const { PlaywrightHomePage } = require('../../pages/PlaywrightHomePage');
const { PlaywrightDocsPage } = require('../../pages/PlaywrightDocsPage');

test.describe('Playwright Demo Tests with POM', () => {

  test('should navigate to Playwright website and verify title', async ({ page }) => {
    // Create an instance of PlaywrightHomePage
    const homePage = new PlaywrightHomePage(page);  

    // Navigate to Playwright homepage
    await homePage.goto();

    // Verify the page title
    await expect(page).toHaveTitle(/Playwright/);
    // Verify the "Get Started" link is visible
    await expect(homePage.getStartedLink).toBeVisible();

    console.log('Successfully loaded Playwright homepage!');

    });

    test('should navigate to Get Started page', async ({ page }) => {
        // Create an instance of PlaywrightHomePage 
        const homePage = new PlaywrightHomePage(page);

        // Navigate to Playwright homepage
        await homePage.goto();

        // Click the "Get Started" link
        await homePage.clickGetStarted();   
        // Create an instance of PlaywrightDocsPage
        const docsPage = new PlaywrightDocsPage(page);

        // Verify the Installation heading is visible
        await docsPage.verifyInstallationHeading();
        // Verify URL changed
        await expect(page).toHaveURL(/.*docs\/intro/);      

        console.log('Successfully navigated to Get Started page!');
    });

    test('should search docs for "locators"', async ({ page }) => {
        // Create an instance of PlaywrightDocsPage
        const docsPage = new PlaywrightDocsPage(page);      
        // Navigate to docs
        await page.goto('https://playwright.dev/docs/intro');       
        // Search the docs for "locators"
        await docsPage.searchDocs('locators');
        console.log('Successfully searched the docs for "locators"!');
    });
});

