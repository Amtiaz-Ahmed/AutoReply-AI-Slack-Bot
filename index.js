// index.js
import 'dotenv/config';
import pkg from '@slack/bolt';
const { App, ExpressReceiver } = pkg;
import { GoogleGenerativeAI } from '@google/generative-ai';

const {
  SLACK_BOT_TOKEN,
  SLACK_SIGNING_SECRET,
  GEMINI_API_KEY,
  PORT = 3000
} = process.env;

if (!SLACK_BOT_TOKEN || !SLACK_SIGNING_SECRET || !GEMINI_API_KEY) {
  console.error('Missing environment variables. Check .env file.');
  process.exit(1);
}

// --- Initialize Google Generative AI ---
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const modelNames = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-exp',
  'gemini-1.5-pro',
  'gemini-1.5-flash-8b',
  'gemini-1.5-flash'
];

let model;

// --- Try each model until one works ---
async function initializeModel() {
  for (const modelName of modelNames) {
    try {
      const testModel = genAI.getGenerativeModel({ model: modelName });
      await testModel.generateContent('test');
      model = testModel;
      console.log(`✅ Using model: ${modelName}`);
      return;
    } catch (err) {
      console.log(`❌ Model ${modelName} failed: ${err.message}`);
    }
  }
  console.error('❌ No available models found. Check your API key.');
  process.exit(1);
}

// --- Use ExpressReceiver to explicitly set the events endpoint ---
const receiver = new ExpressReceiver({
  signingSecret: SLACK_SIGNING_SECRET,
  endpoints: '/slack/events', // Slack will POST events here
});

const app = new App({
  token: SLACK_BOT_TOKEN,
  receiver
});

// --- Helper: get AI reply from Google Gemini ---
async function generateReply(userMessage, context = '') {
  const prompt = `You are a polite, concise assistant that drafts professional Slack replies.
Message: "${userMessage}"
Context: "${context}"
Write a short, helpful, polite reply suitable for Slack. Keep it under 150 words.`;
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const reply = response.text();
    return reply ? reply.trim() : null;
  } catch (err) {
    console.error('Gemini error:', err.message);
    return null;
  }
}

// --- Avoid reacting to bot messages ---
function isBotMessage(message) {
  return message?.subtype === 'bot_message' || !!message?.bot_id;
}

// --- Handle when someone mentions the bot in a channel ---
app.event('app_mention', async ({ event, client, logger }) => {
  try {
    if (isBotMessage(event)) return;

    const userText = event.text.replace(/<@[^>]+>/g, '').trim();
    const context = `From channel ${event.channel}`;
    const aiReply = await generateReply(userText, context);

    if (!aiReply) {
      await client.chat.postMessage({
        channel: event.channel,
        thread_ts: event.ts,
        text: "Sorry, I couldn't generate a reply right now. Try again later."
      });
      return;
    }

    await client.chat.postMessage({
      channel: event.channel,
      thread_ts: event.ts,
      text: aiReply
    });
  } catch (err) {
    logger.error(err);
  }
});

// --- Handle direct messages (IMs) ---
app.message(async ({ message, client, logger }) => {
  try {
    if (isBotMessage(message)) return;

    const channelId = message.channel;
    if (!channelId || !channelId.startsWith('D')) return;

    const userText = message.text || '';
    if (!userText.trim()) return;

    const aiReply = await generateReply(userText, 'Direct message');

    if (!aiReply) {
      await client.chat.postMessage({
        channel: channelId,
        text: "Sorry, I couldn't generate a reply right now. Try again later."
      });
      return;
    }

    await client.chat.postMessage({
      channel: channelId,
      text: aiReply
    });
  } catch (err) {
    logger.error(err);
  }
});

// --- Start the server ---
(async () => {
  await initializeModel();
  await app.start(Number(PORT));
  console.log(`⚡️ Slack AI Bot is running on port ${PORT}`);
})();