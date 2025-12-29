require('dotenv').config();
const axios = require('axios');
const puppeteer = require('puppeteer');
// const { OpenAI } = require('openai'); // Commented out to save money

const API_URL = 'http://localhost:5000/api';

// Mocking OpenAI to bypass the 429 Error
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function run() {
    console.log("Worker started (MOCK MODE)...");

    const browser = await puppeteer.launch({ headless: "new" });
    
    try {
        const { data: articles } = await axios.get(`${API_URL}/articles`);

        for (const article of articles) {
            if (article.updated_content) continue; 
            
            console.log(`Processing: ${article.title}`);

            const page = await browser.newPage();
            
            try {
                // Scrape Google
                await page.goto(`https://www.google.com/search?q=${encodeURIComponent(article.title)}`, {
                    waitUntil: 'domcontentloaded',
                    timeout: 30000 
                });

                const links = await page.evaluate(() => {
                    return Array.from(document.querySelectorAll('div.g a'))
                        .map(a => a.href)
                        .filter(href => href.startsWith('http') && !href.includes('google'))
                        .slice(0, 2);
                });

                await page.close();

                // Scrape Links
                let context = "";
                for (const link of links) {
                    try {
                        const { data } = await axios.get(link, { timeout: 10000 });
                        const cleanText = data.replace(/<[^>]*>?/gm, '').substring(0, 1000);
                        context += `\nSource (${link}): ${cleanText}`;
                    } catch (e) { 
                        console.log(`Failed to read ${link}`); 
                    }
                }

                // --- START MOCK AI RESPONSE ---
                // Instead of calling OpenAI, we just create a fake summary.
                // This lets your database update successfully.
                
                const newContent = `
                    <h3>AI Summary for: ${article.title}</h3>
                    <p>This is a simulated AI response because the API quota is exceeded. 
                    However, the worker successfully scraped ${links.length} sources.</p>
                    <p><b>Scraped Context Snippet:</b> ${context.substring(0, 200)}...</p>
                `;
                
                // --- END MOCK AI RESPONSE ---

                await axios.put(`${API_URL}/articles/${article.id}`, {
                    updated_content: newContent,
                    reference_links: JSON.stringify(links)
                });
                console.log(`Updated ID: ${article.id} (Simulated)`);
                
                await sleep(1000);

            } catch (pageErr) {
                console.error("Scraping error:", pageErr.message);
                if (page && !page.isClosed()) await page.close();
            }
        }
    } catch (mainError) {
        console.error("Main Process Error:", mainError.message);
    } finally {
        if (browser) await browser.close();
        console.log("Worker finished.");
    }
}

run();