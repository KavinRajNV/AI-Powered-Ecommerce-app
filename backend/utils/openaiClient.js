import OpenAI from 'openai';
import 'dotenv/config';

if (!process.env.OPENAI_API_KEY) {
    console.warn("WARNING: OPENAI_API_KEY is not defined in .env file.");
}

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export default client;
