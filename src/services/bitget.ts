import axios from 'axios';
import crypto from 'crypto';

export class BitgetService {
    private baseUrl = 'https://api.bitget.com';

    constructor(
        private apiKey?: string,
        private apiSecret?: string,
        private passphrase?: string
    ) { }

    private generateSignature(timestamp: string, method: string, requestPath: string, body: string = '') {
        const message = timestamp + method.toUpperCase() + requestPath + body;
        return crypto
            .createHmac('sha256', this.apiSecret || '')
            .update(message)
            .digest('base64');
    }

    private getAuthHeaders(method: string, requestPath: string, body: any = null) {
        const timestamp = Date.now().toString();
        const bodyStr = body ? JSON.stringify(body) : '';
        return {
            'ACCESS-KEY': this.apiKey,
            'ACCESS-SIGN': this.generateSignature(timestamp, method, requestPath, bodyStr),
            'ACCESS-PASSPHRASE': this.passphrase,
            'ACCESS-TIMESTAMP': timestamp,
            'Content-Type': 'application/json',
        };
    }

    // PUBLIC: Get live price (for Mock/Public monitoring)
    async getLivePrice(symbol: string): Promise<number> {
        try {
            const response = await axios.get(`${this.baseUrl}/api/v2/spot/market/tickers?symbol=${symbol}USDT`);
            if (response.data && response.data.data && response.data.data[0]) {
                return parseFloat(response.data.data[0].lastPr);
            }
            throw new Error('Price not found');
        } catch (error) {
            console.error(`Error fetching price for ${symbol}:`, error);
            throw error;
        }
    }

    // PUBLIC: Get ATH (using candlestick data for last 6 months)
    async getATH(symbol: string): Promise<number> {
        try {
            // 6 months in minutes = 6 * 30 * 24 * 60 = 259,200
            // We'll use 1-day candles and find the max
            const response = await axios.get(`${this.baseUrl}/api/v2/spot/market/history-candles?symbol=${symbol}USDT&granularity=1day&limit=200`);
            if (response.data && response.data.data) {
                const highs = response.data.data.map((c: any) => parseFloat(c[2])); // index 2 is High
                return Math.max(...highs);
            }
            throw new Error('ATH history not found');
        } catch (error) {
            console.error(`Error fetching ATH for ${symbol}:`, error);
            throw error;
        }
    }

    // PRIVATE: Get Quote for Convert
    async getConvertQuote(fromCoin: string, toCoin: string, size: string) {
        const path = '/api/v2/convert/trade'; // This is actually the execute endpoint, need to check Bitget docs for exact Quote endpoint if it differs
        // NOTE: Based on user request, we use POST /api/v2/convert/trade
        // We'll implement the 2-step flow: Quote -> Execute
        return null; // Placeholder until exact endpoint confirmed
    }

    // PRIVATE: Execute Convert
    async executeConvert(traceId: string) {
        // POST /api/v2/convert/trade with traceId
    }

    // PRIVATE: Get Wallet Balance
    async getWalletBalance(coin: string): Promise<number> {
        const path = `/api/v2/spot/account/assets?asset=${coin}`;
        const headers = this.getAuthHeaders('GET', path);
        const response = await axios.get(`${this.baseUrl}${path}`, { headers });
        if (response.data && response.data.data && response.data.data[0]) {
            return parseFloat(response.data.data[0].available);
        }
        return 0;
    }
}
