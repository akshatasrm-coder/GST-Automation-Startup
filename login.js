const { chromium } = require('playwright');

async function loginGST(page, username, password) {
    try {
        console.log("Navigating to GST Login page...");
        await page.goto('https://services.gst.gov.in/services/login');

        let loginSuccessful = false;

        while (!loginSuccessful) {
            console.log("Filling credentials...");
            await page.locator('#username').fill(username);
            await page.locator('#user_pass').fill(password);
            
            console.log("Pressing Tab to focus on the Captcha input...");
            await page.keyboard.press('Tab');

            console.log("\n⚠️ ACTION REQUIRED:");
            console.log("Please type the Captcha into the browser and press ENTER.");

            // Wait for one of the conditions to meet
            await Promise.race([
                page.waitForURL('https://services.gst.gov.in/services/auth/fowelcome', { timeout: 0 }),
                page.waitForSelector('.alert.alert-danger:has-text("Invalid Username or Password")', { timeout: 0 }),
                page.waitForSelector('span[data-ng-bind="trans.ERR_SWEB_9000"]', { timeout: 0 })
            ]);

            const currentUrl = page.url();
            const isCredsErrorVisible = await page.locator('.alert.alert-danger:has-text("Invalid Username or Password")').isVisible();
            const isCaptchaErrorVisible = await page.locator('span[data-ng-bind="trans.ERR_SWEB_9000"]').isVisible();

            if (currentUrl.includes('/auth/fowelcome')) {
                console.log("🎉 Login Successful! Redirected to the welcome page.");
                loginSuccessful = true;
                // Return true to indicate successful login
                return true;
            } 
            else if (isCredsErrorVisible) {
                console.error("❌ Error: Invalid Username or Password. Skipping process.");
                return false; 
            } 
            else if (isCaptchaErrorVisible) {
                console.log("🔄 Captcha was incorrect. Resetting for another attempt...");
                await page.waitForTimeout(1000); 
            }
        }
    } catch (error) {
        console.error("An error occurred during login:", error);
        return false;
    }
}

// Export the function so it can be used by main.js
module.exports = { loginGST };