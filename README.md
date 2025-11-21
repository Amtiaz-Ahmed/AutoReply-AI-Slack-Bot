# AutoReply AI Slack Bot

A smart Slack bot built with Node.js and [Slack Bolt](https://slack.dev/bolt-js/) that uses Google's [Gemini AI](https://ai.google.dev/) to generate intelligent, context-aware auto-replies.

## Features

- **Smart Auto-Replies**: Automatically responds to messages when mentioned in channels or sent a direct message.
- **Context Aware**: Understands if the message is from a public channel or a direct message to tailor the response.
- **Robust AI Integration**: Tries multiple Gemini models (e.g., `gemini-2.0-flash`, `gemini-1.5-pro`) to ensure service availability.
- **Polite & Professional**: configured to draft concise, helpful, and professional responses suitable for a workplace environment.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Slack Workspace with permissions to install apps.
- A [Google Cloud Project](https://console.cloud.google.com/) with the Gemini API enabled and an API Key.

## Installation

1. **Clone the repository** (if applicable) or download the source code.

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Configuration

1. **Create a `.env` file** in the root directory of the project.

2. **Add the following environment variables**:
   ```env
   SLACK_BOT_TOKEN=xoxb-your-bot-token
   SLACK_SIGNING_SECRET=your-signing-secret
   GEMINI_API_KEY=your-gemini-api-key
   PORT=3000
   ```

   - `SLACK_BOT_TOKEN`: Found in your Slack App settings under **OAuth & Permissions**.
   - `SLACK_SIGNING_SECRET`: Found in your Slack App settings under **Basic Information**.
   - `GEMINI_API_KEY`: Generated from Google AI Studio.

## Usage

1. **Start the bot**:
   ```bash
   npm start
   ```
   Or directly with node:
   ```bash
   node index.js
   ```

2. **Slack App Configuration**:
   - Ensure your Slack App has the following **Bot Token Scopes**:
     - `app_mentions:read`
     - `chat:write`
     - `im:history`
     - `im:read` (optional, depending on exact needs)
   - Enable **Event Subscriptions** and set the Request URL to your server's URL + `/slack/events` (e.g., `https://your-domain.com/slack/events`).
   - Subscribe to the following **Bot Events**:
     - `app_mention`
     - `message.im`

3. **Interact**:
   - **Channel**: Mention the bot: `@YourBotName Hello!`
   - **DM**: Send a direct message: `Can you help me with this?`

## Project Structure

- `index.js`: Main entry point containing the bot logic and AI integration.
- `package.json`: Project dependencies and scripts.
- `.env`: Environment variables (not committed to version control).
