class PlaywrightHomePage {
    /**
     * 
     * @param {import ('@playwright/test').Page } page  
     */
    constructor(page) {
        this.page = page; 

        // Locators
        this.getStartedLink = page.getByRole('link', { name: 'Get started' });
        this.searchButton = page.getByRole('button', { name: 'Search' });
        this.searchInput = page.locator('input[placeholder="Search"]');
    }


    //Actions    

    /*
        * Navigate to Playwright homepage
    */
    async goto() {
        await this.page.goto('https://playwright.dev/');
    }

    /* Click the "Get Started" link */
    async clickGetStarted() {
        await this.getStartedLink.click();
    }

    /* Search the docs for a given query */
    async searchDocs(query) {
        await this.searchButton.click();
        await this.searchInput.fill(query);
    }
}

//Exporting the class
module.exports = { PlaywrightHomePage };