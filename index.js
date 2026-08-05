const COMMUNITY_LIST_URL = 'https://raw.githubusercontent.com/ai-robots-txt/ai.robots.txt/main/robots.txt';

let cachedBots = null;
let lastFetchTime = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

async function getBadBots() {
    const now = Date.now();
    
    if (cachedBots && (now - lastFetchTime < CACHE_DURATION)) {
        return cachedBots;
    }

    try {
        const response = await fetch(COMMUNITY_LIST_URL);
        if (!response.ok) throw new Error('Failed to fetch community list');
        
        const data = await response.text();
        const bots = [];
        const lines = data.split('\n');
        
        for (const line of lines) {
            const cleanLine = line.trim().toLowerCase();
            if (cleanLine.startsWith('user-agent:')) {
                const botName = cleanLine.split(':')[1].trim();
                if (botName !== '*' && botName !== '') {
                    bots.push(botName);
                }
            }
        }
        
        cachedBots = bots;
        lastFetchTime = now;
        return bots;
    } catch (error) {
        console.error('Robotex failed to fetch bot list:', error.message);
        return [];
    }
}

export async function isBot(userAgentString) {
    if (!userAgentString) return false;
    
    const bots = await getBadBots();
    const incomingUA = userAgentString.toLowerCase();
    
    return bots.some(bot => incomingUA.includes(bot));
}