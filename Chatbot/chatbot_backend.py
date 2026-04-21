from langchain_aws import ChatBedrockConverse
from langchain_core.messages import HumanMessage, AIMessage

# Create Bedrock client
def demo_chatbot():
    return ChatBedrockConverse(
        credentials_profile_name='default',
        model="amazon.nova-pro-v1:0",
        temperature=0.1,
        max_tokens=1000
    )

# Memory (chat history)
def demo_memory():
    return []

# Conversation function
def demo_conversation(input_text, memory):
    llm = demo_chatbot()

    # add user message
    memory.append(HumanMessage(content=input_text))

    # call model
    response = llm.invoke(memory)

    # add bot response
    memory.append(AIMessage(content=response.content))

    return response.content