const {expect} = require('@playwright/test');
class PlaywrightDocsPage {
  constructor(page) {
    this.page = page;   
    // Locators
    this.installationHeading = page.getByRole('heading', { name: 'Installation' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.searchInput = page.locator('input#docsearch-input.DocSearch-Input');
  }

  //Actions

  /*
      * Verify the Installation heading is visible
  */
  async verifyInstallationHeading() {
      await expect(this.installationHeading).toBeVisible();
  }
    /* Search the docs for a given query */
    async searchDocs(query) {
        await this.searchButton.click();
        await this.searchInput.fill(query);
    }
}

//Exporting the class
module.exports = { PlaywrightDocsPage };