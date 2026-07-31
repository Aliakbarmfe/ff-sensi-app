const API_KEYS = [
    process.env.GEMINI_KEY_1 || "AIzaSyBplegBescNj3jvKLZthnQlOnWDRcaq4lY",
    process.env.GEMINI_KEY_2 || "AIzaSyC8CoP2N9O2IMVI9_ZAZCzBcSo5Ru28r2A",
    process.env.GEMINI_KEY_3 || "AIzaSyCbwvn9UJEzi9pg2m4jG6kW7AUu43No1ic",
    process.env.GEMINI_KEY_4 || "AIzaSyAtT8oV2boE-SSjBTaMnkS55x_9L2jNLQc",
    process.env.GEMINI_KEY_5 || "AIzaSyCNHV3LYUMqqk24jSJ_mxCcC1fR1a2XxyA",
    process.env.GEMINI_KEY_6 || "AIzaSyC8JYZ1PR8mlmvAKN5xqdcPr2OcSo7aN6o"
];

let currentKeyIndex = 0;

function getApiKey() {
    const key = API_KEYS[currentKeyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
    return key;
}

module.exports = async (req, res) => {
    // تنظیمات CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        const { device, ram, android, gameType } = req.body || {};

        if (!device) {
            return res.status(400).json({ error: "مدل گوشی وارد نشده است." });
        }

        const promptText = `
تو یک متخصص فنی گیمینگ و تنظیمات بازی Free Fire هستی.
مشخصات کاربر:
- مدل دستگاه: "${device}"
- مقدار رم: ${ram} گیگابایت
- نسخه اندروید: ${android}
- نوع بازی: ${gameType}

دستورالعمل‌های مهم:
1. اگر نام گوشی کاملاً ساختگی یا نامفهوم است (مثل "asdf", "1234")، مقدار isValidDevice را false بگذار.
2. اگر نام گوشی معتبر است، isValidDevice را true بگذار و تنظیمات Sensitivity (0 تا 100)، DPI و اندازه دکمه شلیک (Fire Button) را برای این گوشی دقیق محاسبه کن.

پاسخ را **صرفاً و فقط** به فرمت JSON زیر برگردان و هیچ متن یا توضیحات اضافی بیرون از JSON ننویس:
{
  "isValidDevice": true,
  "errorMessage": "",
  "verifiedDeviceName": "${device}",
  "general": 95,
  "redDot": 90,
  "scope2x": 85,
  "scope4x": 80,
  "sniperScope": 50,
  "freeCamera": 65,
  "fireButton": "48%",
  "dpi": "DPI 450"
}`;

        const apiKey = getApiKey();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: promptText }]
                }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Google API Error:", data);
            return res.status(500).json({ error: "خطای کلید یا سرویس گوگل." });
        }

        const rawText = data.candidates[0].content.parts[0].text;
        const resultJson = JSON.parse(rawText);

        return res.status(200).json(resultJson);

    } catch (error) {
        console.error("Vercel Direct Fetch Error:", error);
        return res.status(500).json({ error: "خطا در پردازش اطلاعات سرور." });
    }
};
