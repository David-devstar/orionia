const puppeteer = require('puppeteer');

(async () => {
    try {
        const browser = await puppeteer.launch({ headless: "new" });
        const page = await browser.newPage();
        
        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log('BROWSER_ERROR:', msg.text());
            }
        });
        
        page.on('pageerror', error => {
            console.log('PAGE_ERROR:', error.message);
            console.log('PAGE_ERROR_STACK:', error.stack);
        });

        await page.goto('http://localhost:5173/ServicioCliente', { waitUntil: 'networkidle0' });
        
        await browser.close();
    } catch (e) {
        console.error("Script error:", e);
    }
})();
