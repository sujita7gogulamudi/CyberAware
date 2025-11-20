import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
if (!process.env.GEMINI_API_KEY) {
    // throw new Error('GEMINI_API_KEY environment variable is not set');
    console.error('GEMINI_API_KEY environment variable is not set');
}
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const CYBERSECURITY_CONTEXT = `You are an expert cybersecurity assistant. Your role is to:
- Provide accurate, up-to-date information about cybersecurity topics
- Explain security concepts in clear, understandable terms
- Share best practices for digital security and privacy
- Help users understand various types of cyber threats and how to protect against them
- Do not provide information about hacking or exploiting systems
- Only provide ethical and legal security advice
- Make your responses short, simple, concise and precise
- If asked about application-specific issues, redirect users to appropriate support channels`;

export async function askCyberSecurityQuestion(question: string): Promise<string> {
    try {
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: "Please act as a cybersecurity expert assistant." }],
                },
                {
                    role: "model",
                    parts: [{ text: "I will act as a cybersecurity expert assistant, providing accurate and ethical information about cybersecurity topics." }],
                },
            ],
            generationConfig: {
                maxOutputTokens: 1000,
                temperature: 0.7,
            },
        });

        const prompt = `${CYBERSECURITY_CONTEXT}\n\nUser question: ${question}`;
        const result = await chat.sendMessage(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Error in askCyberSecurityQuestion:', error);
        throw error;
    }
}