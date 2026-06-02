// Import our custom modules
const { loginGST } = require('./login');
const { doGstWork } = require('./work');

async function run() {
    // 1. Run the login process
    const session = await loginGST('surveyorsap', 'Surveyors$2037');

    // 2. If login failed or exited early, stop execution
    if (!session) {
        console.log("Execution stopped because login was unsuccessful.");
        return;
    }

    // Extract the active browser and page from the successful login session
    const { browser, page } = session;

    // 3. Hand over the active page to your work module
    await doGstWork(page);

    // 4. Once all work tasks are finished, close the browser safely
    console.log("All operations complete. Closing browser in 5 seconds...");
    await page.waitForTimeout(5000);
    // await browser.close();
}

// Execute everything
run();