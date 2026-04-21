# Technology Stack

## Languages
- **Python 3** — Lambda function, Streamlit apps, Flask backend, LangChain chatbot
- **JavaScript (JSX)** — React frontend (`varad-ai/src/`)

## AWS Services
- **AWS Lambda** — Serverless inference handler (`lambda_function.py`)
- **AWS API Gateway** — REST endpoint exposing Lambda (`/Prod/sme_assistant`)
- **AWS Bedrock** — LLM inference using `amazon.nova-pro-v1:0` (Amazon Nova Pro)
- **boto3** — AWS SDK for Python; used for `bedrock-runtime` client

## Python Dependencies

### Lambda / Core
- `boto3` — AWS SDK, Bedrock runtime client
- `json` — Request/response serialization

### Streamlit App
- `streamlit` — UI framework
- `requests` — HTTP client for API Gateway calls
- `re`, `html`, `json` — Text cleaning and escaping utilities

### LangChain Chatbot
- `langchain` — `ConversationSummaryBufferMemory`, `ConversationChain`
- `langchain_aws` — `ChatBedrockConverse` integration

### Flask Proxy (varad-ai)
- `flask` — Lightweight WSGI web framework
- `flask_cors` — CORS middleware (`CORS(app)`)

## Frontend (varad-ai) — Node.js

### Runtime Dependencies
| Package | Version | Purpose |
|---|---|---|
| react | ^19.2.4 | UI library |
| react-dom | ^19.2.4 | DOM renderer |
| react-markdown | ^10.1.0 | Markdown rendering |
| remark-gfm | ^4.0.1 | GitHub Flavored Markdown plugin |

### Dev Dependencies
| Package | Version | Purpose |
|---|---|---|
| vite | ^8.0.1 | Build tool and dev server |
| @vitejs/plugin-react | ^6.0.1 | React + Oxc transform |
| tailwindcss | ^4.2.2 | Utility-first CSS |
| @tailwindcss/vite | ^4.2.2 | Tailwind Vite plugin |
| eslint | ^9.39.4 | Linter |
| eslint-plugin-react-hooks | ^7.0.1 | Hooks lint rules |
| eslint-plugin-react-refresh | ^0.5.2 | HMR lint rules |
| @types/react | ^19.2.14 | TypeScript types |

## Build System

### Frontend
- **Vite 8** with `@vitejs/plugin-react` (Oxc-based transform)
- **Tailwind CSS v4** integrated as a Vite plugin (no `tailwind.config.js` needed)
- Module type: `"type": "module"` (ESM)

### Development Commands
```bash
# Frontend (varad-ai/)
npm run dev        # Start Vite dev server with HMR
npm run build      # Production build
npm run lint       # Run ESLint
npm run preview    # Preview production build

# Flask backend (varad-ai/)
python app.py      # Start Flask on port 5000

# Streamlit apps
streamlit run streamlit_app.py
streamlit run Chatbot/chatbot_frontend.py

# Lambda — deploy via AWS Console or SAM/CDK
```

## Model Configuration (Bedrock)
```python
modelId = 'amazon.nova-pro-v1:0'
inferenceConfig = {
    "maxTokens": 2500,
    "topP": 0.9,
    "topK": 20,
    "temperature": 0.7
}
```

## LangChain Model Config
```python
ChatBedrockConverse(
    credentials_profile_name='default',
    model="amazon.nova-pro-v1:0",
    temperature=0.1,
    max_tokens=1000
)
ConversationSummaryBufferMemory(llm=llm_data, max_token_limit=2000)
```
