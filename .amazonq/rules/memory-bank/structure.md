# Project Structure

## Directory Layout

```
Equipment_SME_Code/
├── .amazonq/rules/memory-bank/     # Amazon Q memory bank documentation
├── Chatbot/                        # LangChain conversational chatbot
│   ├── .venv chatbot/              # Python virtual environment
│   ├── chatbot_backend.py          # LangChain + Bedrock model/memory/chain setup
│   └── chatbot_frontend.py         # Streamlit UI for LangChain chatbot
├── varad-ai/                       # React + Vite SPA with Flask proxy backend
│   ├── public/                     # Static assets (favicon, icons)
│   ├── src/
│   │   ├── assets/                 # Images and SVGs
│   │   ├── App.jsx                 # Root React component
│   │   ├── App.css                 # Component styles
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles (Tailwind)
│   ├── app.py                      # Flask backend proxy (port 5000)
│   ├── eslint.config.js            # ESLint flat config
│   ├── vite.config.js              # Vite build config with Tailwind plugin
│   ├── index.html                  # HTML entry point
│   └── package.json                # Node dependencies
├── lambda_function.py              # AWS Lambda handler (Bedrock inference)
├── sample_test_event.json          # Lambda test payload
└── streamlit_app.py                # Production Streamlit UI (VertaxSnow AI)
```

## Core Components and Relationships

### Inference Layer
- `lambda_function.py` is the core AI engine — invokes Bedrock `amazon.nova-pro-v1:0` via `boto3`
- Deployed behind AWS API Gateway at `https://cjcg8iggi5.execute-api.us-east-1.amazonaws.com/Prod/sme_assistant`
- `streamlit_app.py` calls this endpoint directly via `requests.post`

### React App Stack
- `varad-ai/app.py` (Flask) acts as a local proxy between the React frontend and any backend logic
- `varad-ai/src/App.jsx` is the root component; `main.jsx` mounts it to the DOM
- Vite proxies `/api/*` requests to Flask during development

### LangChain Stack
- `chatbot_backend.py` owns all AI logic: model init, memory, and conversation chain
- `chatbot_frontend.py` imports `chatbot_backend` as `demo` and wires it to Streamlit session state

## Architectural Patterns

### Separation of Concerns
Each sub-project cleanly separates frontend from backend:
- Streamlit app: UI + HTTP client only, AI logic lives in Lambda
- React app: UI only, Flask handles backend routing
- Chatbot: `chatbot_frontend.py` (UI) + `chatbot_backend.py` (AI logic)

### Serverless AI Inference
Lambda + API Gateway pattern decouples the AI model from all frontends, allowing any client to call the same endpoint.

### Session State for Conversation History
Both Streamlit apps use `st.session_state` to persist messages and memory across rerenders — a standard Streamlit pattern for stateful chat UIs.

### Multi-Frontend, Single Backend
The Lambda endpoint is frontend-agnostic; both the Streamlit app and potentially the React app can target it.
