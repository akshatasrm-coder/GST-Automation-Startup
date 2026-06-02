const xlsx = require('xlsx');

// Helper to read users from the Excel sheet
function getClientsFromExcel() {
    try {
        const filePath = './inputs/GST Auto Login all client.xlsm';
        const workbook = xlsx.readFile(filePath);
        // Using 'customer data and filing return' sheet as it contains USER ID and PASSWORD columns
        const sheetName = 'customer data and filing return';
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
            console.error(`Sheet "${sheetName}" not found in Excel file.`);
            return [];
        }
        return xlsx.utils.sheet_to_json(sheet);
    } catch (error) {
        console.error("Failed to read clients from Excel file:", error);
        return [];
    }
}

module.exports = { getClientsFromExcel };
