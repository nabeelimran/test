const puppeteer = require('puppeteer');

// NOTE: LinkedIn's terms of service prohibit scraping.
// This script is for educational purposes only.
// Using this script may lead to your account being restricted or banned.

// It is highly recommended to use environment variables for your credentials.
// Create a .env file and add your LinkedIn email and password:
// LINKEDIN_EMAIL=your-email@example.com
// LINKEDIN_PASSWORD=your-password
// For this example, we will use hardcoded placeholders.
const LINKEDIN_EMAIL = 'your-email@example.com';
const LINKEDIN_PASSWORD = 'your-password';

(async () => {
  let browser;
  try {
    console.log('Launching browser...');
    browser = await puppeteer.launch({ headless: true }); // set headless: false to see the browser
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    // Navigate to LinkedIn login page
    console.log('Navigating to LinkedIn login page...');
    await page.goto('https://www.linkedin.com/login', { waitUntil: 'domcontentloaded' });

    // --- Login ---
    console.log('Logging in...');
    await page.type('#username', LINKEDIN_EMAIL);
    await page.type('#password', LINKEDIN_PASSWORD);
    await page.click('button[type="submit"]');

    // Wait for navigation and check for successful login
    await page.waitForNavigation({ waitUntil: 'domcontentloaded' });

    try {
        await page.waitForSelector('.search-global-typeahead__input', { timeout: 10000 });
        console.log('Login successful.');
    } catch(e) {
        console.error('Login failed. A security check (like a CAPTCHA or 2FA) might be required.');
        console.error('If running with headless: false, you might need to solve it manually.');
        await browser.close();
        return;
    }

    // --- Navigate to a profile page ---
    const profileUrl = 'https://www.linkedin.com/in/williamhgates/'; // Bill Gates' profile
    console.log(`Navigating to profile: ${profileUrl}`);
    await page.goto(profileUrl, { waitUntil: 'domcontentloaded' });

    // --- Scrape data ---
    // NOTE: These selectors are subject to change by LinkedIn.
    console.log('Scraping data...');

    // Wait for the main profile section to load
    await page.waitForSelector('.pv-text-details__left-panel', { timeout: 10000 });

    const profileData = await page.evaluate(() => {
        const nameElement = document.querySelector('.pv-text-details__left-panel h1');
        const headlineElement = document.querySelector('.pv-text-details__left-panel .text-body-medium');

        const name = nameElement ? nameElement.innerText.trim() : 'Name not found';
        const headline = headlineElement ? headlineElement.innerText.trim() : 'Headline not found';

        return { name, headline };
    });

    console.log('Scraped data:', profileData);

  } catch (error) {
    console.error('An error occurred:', error);
  } finally {
    if (browser) {
      await browser.close();
      console.log('Browser closed.');
    }
  }
})();
