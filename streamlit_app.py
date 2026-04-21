import streamlit as st
import streamlit.components.v1 as components
import requests
import json
import re
import html

st.set_page_config(
    page_title="VertaxSnow AI Assistant",
    page_icon="⚡",
    layout="wide"
)

# ---------- Session State ----------
if "messages" not in st.session_state:
    st.session_state.messages = []

if "history" not in st.session_state:
    st.session_state.history = []

# ---------- Helpers ----------
def extract_final_text(response_json):
    result = response_json

    if isinstance(response_json, dict) and "body" in response_json:
        body = response_json["body"]
        if isinstance(body, str):
            try:
                result = json.loads(body)
            except json.JSONDecodeError:
                result = body
        else:
            result = body

    if isinstance(result, dict) and "response" in result:
        final_text = result["response"]
    else:
        final_text = result

    if isinstance(final_text, str):
        try:
            parsed_text = json.loads(final_text)
            if isinstance(parsed_text, str):
                final_text = parsed_text
        except Exception:
            pass

    return str(final_text)

def clean_text_spacing(text):
    text = text.replace("\r\n", "\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()

# ---------- CSS ----------
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    html, body, [class*="css"] {
        font-family: 'Inter', sans-serif;
        color: #f1f1f1 !important;
    }

    p, li, h1, h2, h3, h4, h5, h6, span, div, strong, em, label {
        color: #f1f1f1 !important;
    }
    
    .stApp {
        background: #0f0f0f;
    }

    .block-container {
        padding-top: 0.6rem !important;
        padding-bottom: 8rem !important;
        max-width: 1000px;
    }

    header[data-testid="stHeader"] {
        background: #0b1220 !important;
        height: 56px;
        border-bottom: 1px solid #1f2937;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        width: 100vw !important;
        z-index: 999990 !important;
    }

    .topbar-title {
        position: fixed;
        top: 12px;
        left: 20px;
        z-index: 9999;
        color: white;
        font-size: 20px;
        font-weight: 700;
        pointer-events: none;
    }

    section[data-testid="stSidebar"] {
        background: #171717 !important;
        border-right: 1px solid #2a2a2a;
        min-width: 280px !important;
        max-width: 280px !important;
    }

    .sidebar-logo {
        color: white;
        font-size: 22px;
        font-weight: 700;
        padding: 8px 8px 16px 8px;
        border-bottom: 1px solid #2a2a2a;
        margin-bottom: 12px;
    }

    .history-title {
        color: #b4b4b4;
        font-size: 12px;
        font-weight: 600;
        margin: 10px 8px 8px 8px;
        text-transform: uppercase;
        letter-spacing: 0.4px;
    }

    .history-item {
        background: #212121;
        color: #ececec;
        padding: 10px 12px;
        border-radius: 10px;
        margin: 8px;
        font-size: 14px;
        line-height: 1.35;
        border: 1px solid #2a2a2a;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
    }

    .chat-wrapper {
        max-width: 900px;
        margin: 0 auto;
        padding-top: 8px;
        padding-bottom: 140px;
    }

    .msg-row {
        display: flex;
        margin: 10px 0;
    }

    .msg-user {
        justify-content: flex-end;
    }

    .msg-assistant {
        justify-content: flex-start;
    }

    .bubble {
        max-width: 82%;
        padding: 12px 15px;
        border-radius: 16px;
        font-size: 15px;
        line-height: 1.45;
        word-break: break-word;
        box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }

    .bubble-user {
        background: #111827;
        color: white;
        border-bottom-right-radius: 6px;
    }

    .bubble-assistant {
        background: #1e1e1e;
        color: #f1f1f1 !important;
        border: 1px solid #333;
        border-bottom-left-radius: 6px;
    }

    .assistant-markdown, .assistant-markdown * {
        background: #1e1e1e !important;
        color: #f1f1f1 !important;
    }

    .assistant-markdown p, .assistant-markdown li,
    .assistant-markdown h1, .assistant-markdown h2,
    .assistant-markdown h3, .assistant-markdown h4,
    .assistant-markdown strong, .assistant-markdown em {
        color: #f1f1f1 !important;
    }

    .assistant-markdown code {
        background: #2d2d2d !important;
        color: #e2e8f0 !important;
    }

    .assistant-markdown pre {
        background: #0f172a !important;
        color: #f8fafc !important;
    }

    .assistant-markdown h1,
    .assistant-markdown h2,
    .assistant-markdown h3,
    .assistant-markdown h4 {
        margin-top: 0.7rem !important;
        margin-bottom: 0.35rem !important;
        line-height: 1.25 !important;
    }

    .assistant-markdown p {
        margin-top: 0.2rem !important;
        margin-bottom: 0.45rem !important;
        line-height: 1.5 !important;
    }

    .assistant-markdown ul,
    .assistant-markdown ol {
        margin-top: 0.2rem !important;
        margin-bottom: 0.45rem !important;
        padding-left: 1.2rem !important;
    }

    .assistant-markdown li {
        margin-bottom: 0.2rem !important;
        line-height: 1.45 !important;
    }

    .assistant-markdown pre {
        margin-top: 0.45rem !important;
        margin-bottom: 0.55rem !important;
        border-radius: 10px;
        padding: 10px 12px;
        background: #0f172a;
        color: #f8fafc;
        overflow-x: auto;
        font-size: 13px;
    }

    .assistant-markdown code {
        font-size: 13px;
    }

    .stChatInput {
        max-width: 800px !important;
        margin: 0 auto !important;
        padding: 0 20px 16px 20px !important;
    }

    [data-testid="stChatInputContainer"] {
        max-width: 800px !important;
        margin: 0 auto !important;
    }

    #fixed-input-bar {
        position: fixed;
        bottom: 0;
        left: 280px;
        right: 0px;
        background: #1a1a1a;
        border-top: 1px solid #333;
        padding: 12px 20px 10px 20px;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .stTextArea textarea {
        border: none !important;
        box-shadow: none !important;
        background: transparent !important;
        font-size: 15px !important;
        min-height: 56px !important;
        padding-top: 6px !important;
            
    }
   
    .input-shell {
        position: fixed;
        bottom: 14px;
        left: calc(280px + (100vw - 280px)/2);
        transform: translateX(-50%);
        width: min(900px, calc(100vw - 340px));
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 18px;
        padding: 10px 12px 6px 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.10);
        z-index: 999;
    }
            
    .stButton button {
        background: #111827 !important;
        color: white !important;
        border: none !important;
        border-radius: 10px !important;
        padding: 10px 18px !important;
        font-weight: 600 !important;
    }

    .stButton button:hover {
        background: #1f2937 !important;
        color: white !important;
    }

    .note {
        color: #9ca3af;
        font-size: 12px;
        text-align: center;
        margin-top: 4px;
    }

    @media (max-width: 900px) {
        .input-shell {
            left: 20px;
            right: 20px;
            transform: none;
            width: auto;
        }

        .topbar-title {
            left: 58px;
            font-size: 18px;
        }
    }
</style>
""", unsafe_allow_html=True)

# ---------- Top Bar Title ----------
st.markdown("<div class='topbar-title'>⚡ VertaxSnow AI Assistant</div>", unsafe_allow_html=True)

# ---------- Sidebar ----------
with st.sidebar:
    st.markdown("<div class='sidebar-logo'>⚡ VertaxSnow AI</div>", unsafe_allow_html=True)
    st.markdown("<div class='history-title'>Recent History</div>", unsafe_allow_html=True)

    if st.session_state.history:
        for item in reversed(st.session_state.history[-12:]):
            st.markdown(f"<div class='history-item'>{html.escape(item)}</div>", unsafe_allow_html=True)
    else:
        st.markdown("<div class='history-item'>No recent history yet</div>", unsafe_allow_html=True)

# ---------- Chat Messages ----------
st.markdown("<div class='chat-wrapper'>", unsafe_allow_html=True)

for message in st.session_state.messages:
    role = message["role"]
    content = message["content"]

    if role == "user":
        st.markdown(
            f"""
            <div class='msg-row msg-user'>
                <div class='bubble bubble-user'>{html.escape(content)}</div>
            </div>
            """,
            unsafe_allow_html=True
        )
    else:
        st.markdown(
            "<div class='msg-row msg-assistant'><div class='bubble bubble-assistant assistant-markdown'>⚡",
            unsafe_allow_html=True
        )
        st.markdown(content)
        st.markdown("</div></div>", unsafe_allow_html=True)

st.markdown("</div>", unsafe_allow_html=True)

# ---------- Fixed Bottom Input (native fixed like ChatGPT) ----------
prompt = st.chat_input("Message To VertaxSnow AI...")

if prompt:
    cleaned_prompt = prompt.strip()
    st.session_state.messages.append({"role": "user", "content": cleaned_prompt})
    st.session_state.history.append(cleaned_prompt[:80])

    try:
        response = requests.post(
            "https://cjcg8iggi5.execute-api.us-east-1.amazonaws.com/Prod/sme_assistant",
            json={"prompt": cleaned_prompt},
            timeout=60
        )
        if response.status_code == 200:
            final_text = extract_final_text(response.json())
            final_text = clean_text_spacing(final_text)
            st.session_state.messages.append({"role": "assistant", "content": final_text})
        else:
            st.session_state.messages.append({"role": "assistant", "content": f"Error: Status {response.status_code}"})
    except Exception as e:
        st.session_state.messages.append({"role": "assistant", "content": f"Error: {str(e)}"})

    st.rerun()