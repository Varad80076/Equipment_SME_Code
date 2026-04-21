import streamlit as st
import chatbot_backend as demo

# Title
st.title("Chatbot Varad 🤖")

# Initialize memory
if "memory" not in st.session_state:
    st.session_state.memory = demo.demo_memory()

# Initialize chat history
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []

# Show previous messages
for message in st.session_state.chat_history:
    with st.chat_message(message["role"]):
        st.markdown(message["text"])

# Input box
user_input = st.chat_input("Type your message...")

if user_input:
    # show user message
    with st.chat_message("user"):
        st.markdown(user_input)

    st.session_state.chat_history.append({
        "role": "user",
        "text": user_input
    })

    # get response
    response = demo.demo_conversation(
        input_text=user_input,
        memory=st.session_state.memory
    )

    # show bot message
    with st.chat_message("assistant"):
        st.markdown(response)

    st.session_state.chat_history.append({
        "role": "assistant",
        "text": response
    })