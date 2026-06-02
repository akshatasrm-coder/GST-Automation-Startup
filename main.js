// Import our custom modules
const { chromium } = require('playwright');
const { getClientsFromExcel } = require('./reader');
const { loginGST } = require('./login');
const { doGstWork } = require('./work');

async function run() {
    const clients = getClientsFromExcel();
    if (clients.length === 0) {
        console.log("No clients found to process.");
        return;
    }

    console.log(`Found ${clients.length} clients in the Excel sheet.`);

    // Launch the browser here in main.js
    const browser = await chromium.launch({ 
        headless: false,
        args: ['--force-device-scale-factor=0.7'] 
    });

    try {
        for (const client of clients) {
            const username = client['USER ID'];
            const password = client['PASSWORD'];

            if (!username || !password) {
                console.log(`Skipping row with missing credentials: ${JSON.stringify(client)}`);
                continue;
            }

            console.log(`\n--------------------------------------------`);
            console.log(`Processing client: ${client[' CLIENT + STATE'] || username}`);
            console.log(`--------------------------------------------`);

            // Use a clean browser context for each client to avoid session sharing
            const context = await browser.newContext();
            const page = await context.newPage();

            try {
                // 1. Run the login process by passing the page and credentials
                const success = await loginGST(page, username, password);

                // 2. If login failed or exited early, move to next client
                if (!success) {
                    console.log(`Login unsuccessful for user: ${username}. Skipping work.`);
                    continue;
                }

                // 3. Hand over the active page and the client's data row to the work module
                await doGstWork(page, client);

                // 4. Wait briefly before closing context for this client
                console.log("Completed work steps. Closing context for this client...");
                await page.waitForTimeout(3000);
            } catch (err) {
                console.error(`An error occurred processing client ${username}:`, err);
            } finally {
                // Close context to clean up session for next user
                await context.close();
            }
        }
    } catch (err) {
        console.error("An error occurred during execution:", err);
    } finally {
        await browser.close();
        console.log("\nBrowser closed. All clients processed.");
    }
}

// Execute everything
run();