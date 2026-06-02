async function doGstWork(page, rowData) {
    console.log(`Starting post-login workflow operations for ${rowData[' CLIENT + STATE'] || 'client'}...`);

    try {
        // --- POPUP HANDLER SECTION ---
        console.log("Checking for any 'Remind me later' popups...");
        const popupButton = page.locator('button, a', { hasText: /remind me later/i });

        try {
            await popupButton.waitFor({ state: 'visible', timeout: 3000 });
            console.log("⚠️ Popup detected! Clicking 'Remind me later'...");
            await popupButton.click();
            
            console.log("Waiting for dashboard layout to stabilize after closing popup...");
            await page.waitForTimeout(3000); 
        } catch (popupErr) {
            console.log("No 'Remind me later' popup appeared. Proceeding normally.");
        }
        // --- END OF POPUP HANDLER ---


        // --- MENU NAVIGATION TO IMS ---
        // 1. Click on the precise "Services" menu tab you provided
        console.log("Clicking on Services menu dropdown...");
        
        // This targets an <a> tag that has data-toggle="dropdown" and contains the word "Services"
        const servicesMenu = page.locator('a[data-toggle="dropdown"]:has-text("Services")');
        
        await servicesMenu.click();
        await page.waitForTimeout(1000); // Wait 1 second for dropdown to expand smoothly

        // 2. Click on "Returns"
        console.log("Clicking on Returns...");
        const returnsMenu = page.locator('a:has-text("Returns")').first();
        await returnsMenu.click();
        await page.waitForTimeout(1000); // Wait 1 second for sub-menu to expand

        // 3. Click the IMS Dashboard link
        console.log("Targeting IMS Dashboard link...");
        const imsLink = page.locator('a[href*="imsDashboard"]');
        
        console.log("Clicking on IMS Dashboard...");
        await imsLink.click();

        console.log("Navigating to IMS Dashboard page...");
        await page.waitForLoadState('networkidle');
        
        console.log("🎉 Successfully arrived at the IMS Dashboard!");

    } catch (error) {
        console.error("An error occurred during the post-login work steps:", error);
    }
}

module.exports = { doGstWork };