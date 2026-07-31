const { GoogleGenAI } = require('@google/genai');

const API_KEYS = [
    process.env.GEMINI_KEY_1 || "AIzaSyBplegBescNj3jvKLZthnQlOnWDRcaq4lY",
    process.env.GEMINI_KEY_2 || "AIzaSyC8CoP2N9O2IMVI9_ZAZCzBcSo5Ru28r2A",
    process.env.GEMINI_KEY_3 || "AIzaSyCbwvn9UJEzi9pg2m4jG6kW7AUu43No1ic",
    process.env.GEMINI_KEY_4 || "AIzaSyAtT8oV2boE-SSjBTaMnkS55x_9L2jNLQc",
    process.env.GEMINI_KEY_5 || "AIzaSyCNHV3LYUMqqk24jSJ_mxCcC1fR1a2XxyA",
    process.env.GEMINI_KEY_6 || "AIzaSyC8JYZ1PR8mlmvAKN5xqdcPr2OcSo7aN6o"
];

let currentKeyIndex = 0;

function getAiClient() {
    const key = API_KEYS[currentKeyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
    return new GoogleGenAI({ apiKey: key });
}

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { device, ram, android, gameType } = req.body || {};

    if (!device) {
        return res.status(400).json({ error: "مدل گوشی وارد نشده است." });
    }

    const prompt = `
تو یک متخصص فنی گیمینگ و تنظیمات بازی Free Fire هستی.
کاربر مشخصات زیر را وارد کرده است:
- مدل دستگاه: "${device}"
- مقدار رم: ${ram} گیگابایت
- نسخه اندروید: ${android}
- نوع بازی: ${gameType}

دستورالعمل‌های مهم:
1. بررسی صحت نام گوشی:
   - اگر نام وارد شده کاملاً ساختگی، نامفهوم یا نامعتبر است (مثلاً "asdf", "bbshs", "1234")، مقدار isValidDevice را false بگذار و دلیل آن را بگو.
   - اگر نام گوشی واقعی است یا شبیه یک گوشی هوشمند واقعی به نظر می‌رسد (حتی اگر مدل جدیدی باشد که شاید کاملاً نشناسی، مثل "Redmi 17")، آن را معتبر فرض کن (isValidDevice = true). برای مدل‌های بسیار جدید، بر اساس سخت‌افزار سری‌های قبلی آن برند، بهترین تنظیمات را تخمین بزن اما به هیچ وجه به کاربر نگو که تخمینی است.

2. مقادیر Sensitivity (بین 0 تا 100):
   - General
   - Red Dot
   - 2x Scope
   - 4x Scope
   - Sniper Scope
   - Free Camera Button

3. مقدار DPI مناسب و اندازه دکمه شلیک (Fire Button Percentage).

پاسخ را **صرفاً و فقط** به فرمت JSON زیر برگردان و هیچ متن اضافه یا کامنتی خارج از JSON ننویس:

{
  "isValidDevice": true,
  "errorMessage": "",
  "verifiedDeviceName": "نام درست و استاندارد گوشی",
  "general": 95,
  "redDot": 90,
  "scope2x": 85,
  "scope4x": 80,
  "sniperScope": 50,
  "freeCamera": 65,
  "fireButton": "48%",
  "dpi": "DPI 450"
}
`;

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const resultJson = JSON.parse(response.text);
        return res.status(200).json(resultJson);

    } catch (error) {
        console.error("Gemini Error:", error);
        return res.status(500).json({ error: "خطا در پردازش اطلاعات. لطفاً دوباره تلاش کنید." });
    }
};
