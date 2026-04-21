# Product Overview

## Project Purpose
Equipment SME Code is an AI-powered equipment/industrial assistant platform — specifically a **wind turbine manufacturing SME (Subject Matter Expert) assistant** — that uses AWS Bedrock (Amazon Nova Pro) to answer domain-specific questions, summarize logs, and provide conversational AI support.

## Value Proposition
Provides domain experts and operators with an intelligent chatbot interface that leverages large language models (LLMs) via AWS Bedrock, enabling natural language interaction with equipment/manufacturing knowledge without requiring ML expertise.

## Key Features and Capabilities

### AI Backend
- AWS Bedrock integration using `amazon.nova-pro-v1:0` model
- Lambda-based serverless inference endpoint exposed via API Gateway
- Configurable inference parameters: temperature, topP, topK, maxTokens
- System prompt engineering for wind turbine manufacturing domain

### Frontend Interfaces (3 variants)
1. **Streamlit App** (`streamlit_app.py`) — Production-grade chat UI branded as "VertaxSnow AI Assistant"
   - Fixed bottom chat input (ChatGPT-style UX)
   - Sidebar with recent conversation history (last 12 items)
   - Markdown rendering for assistant responses
   - Calls AWS API Gateway endpoint directly
2. **React + Vite App** (`varad-ai/`) — Modern SPA frontend
   - Flask backend proxy (`app.py`) with CORS support
   - React 19 with Tailwind CSS v4
   - Markdown rendering via `react-markdown` + `remark-gfm`
3. **LangChain Chatbot** (`Chatbot/`) — Conversational memory chatbot
   - `ConversationSummaryBufferMemory` for long-context retention
   - `ConversationChain` with LangChain + ChatBedrockConverse
   - Streamlit frontend

## Target Users
- Wind turbine manufacturing operators and engineers
- Equipment maintenance teams needing log summarization
- Developers learning AWS Bedrock + LangChain integration patterns

## Use Cases
- Summarizing equipment/turbine logs in natural language
- Conversational Q&A about manufacturing processes
- Multi-turn conversations with memory retention (LangChain variant)
- Rapid prototyping of Bedrock-powered AI assistants
