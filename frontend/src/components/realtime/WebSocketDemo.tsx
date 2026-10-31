

import { useWebSocket } from "../../providers/WebSocketProvider";
import { useState } from "react";
import Button from "../common/Button";
import { useAuth } from "../../providers/AuthProvider"

// export default MessagesPage;


//  NotificationSocket {
//   user_id: string
//   conv_id: string
//   content: string
// }





function MessagesPage() {
  const { sendMessage, status, lastMessage, sendJoin } = useWebSocket();

  const [convId, setConvId] = useState("conk1");
  const [message, setMessage] = useState("");
  const { user} = useAuth() 

  const handleSendMessage = () => {
    if (!message.trim()) return;

    sendMessage({
        Type: "Chat_message",
        data: {
            User_id: user?.user_id,
            Conversation_id: convId,
            Recipient_id: [],
            content: message,
        }
    });

    // Clear input after sending
    setMessage("");
  };

  return (
    <div className="p-4 space-y-4">
      <h2>WebSocket Status: {status}</h2>

      {/* Conversation ID */}
      <input
        type="text"
        value={convId}
        onChange={(e) => setConvId(e.target.value)}
        placeholder="Enter conversation ID"
        className="border p-2 rounded w-full"
      />

      <Button onClick={() => sendJoin(convId)}>
        Send Join
      </Button>

      {/* Message Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
          placeholder="Type your message..."
          className="border p-2 rounded flex-1"
        />

        <Button onClick={handleSendMessage}>
          Send Message
        </Button>
      </div>

      {/* Received Message */}
      <div className="border rounded-lg p-4">
        <h3 className="font-bold mb-2">Received Message</h3>

        {lastMessage ? (
          <pre className="whitespace-pre-wrap break-words">
            {JSON.stringify(lastMessage, null, 2)}
          </pre>
        ) : (
          <p className="text-gray-500">
            Waiting for messages...
          </p>
        )}
      </div>
    </div>
  );
}

export default MessagesPage;
