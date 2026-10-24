
import { useState } from "react";
import { useWebSocket } from "../../hooks/useWebSocket";

export default function WebSocketDemo() {
  const [text, setText] = useState("");

  const { status, lastMessage, sendMessage } = useWebSocket(
    "ws://127.0.0.1:8000/ws?user_id=usr0001"
  );

  function handleSend() {
    if (!text.trim()) return;

    sendMessage({
      type: "chat_message",
      conversation_id: "Room123",
      content: text,
    });

    setText("");
  }

  return (
    <div>
      <p>Connection: {status}</p>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message..."
      />

      <button onClick={handleSend} disabled={status !== "connected"}>
        Send
      </button>

      <pre>{JSON.stringify(lastMessage, null, 2)}</pre>
    </div>
  );
}
