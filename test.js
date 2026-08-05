import { isBot } from './index.js';

async function runTests() {
    console.log("Starting Robotex Middleware Test...\n");

    const visitors = [
        {
            name: "Normal User (Chrome)",
            userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        {
            name: "OpenAI Scraper",
            userAgent: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.0; +https://openai.com/gptbot"
        },
        {
            name: "Common Web Crawler",
            userAgent: "CCBot/2.0 (https://commoncrawl.org/faq/)"
        }
    ];

    for (const visitor of visitors) {
        console.log(`Testing: ${visitor.name}`);
        const blocked = await isBot(visitor.userAgent);
        
        if (blocked) {
            console.log("Result: BLOCKED (Access Denied)\n");
        } else {
            console.log("Result: ALLOWED (Welcome)\n");
        }
    }
}

runTests();