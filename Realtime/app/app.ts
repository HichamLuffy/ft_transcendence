const joinPayload = 
{
    type: 'join', 
    conversation_id: 'conversationId',
    username: 'alice'
};

const chatPayload=
{
    type: 'chat_message',
    conversation_id: 'conversationId',
    content: 'Hello form user after join'
}


const ws = new WebSocket("ws://localhost:8000/ws?user_id=alice");
ws.addEventListener("open", (event)=>{
    ws.send(JSON.stringify(JSON));
});

sendMessage(ws, joinPayload);
sendMessage(ws, chatPayload);
// sendMessage(ws, typingPayload);


// ws.onopen = () => {
//     console.log("WebSocket connected");

//     ws.send(JSON.stringify({
//         type: "join",
//         conversation_id: "conversationId",
//         username: "alice"
//     }));
// };

// ws.onmessage = (event) => {
//     console.log("Received:", event.data);
// };

// ws.onerror = (error) => {
//     console.error("WebSocket error:", error);
// };

// ws.onclose = (event) => {
//     console.log("WebSocket closed:", event.code, event.reason);
// };

// function sendMessage(content:string) {
//     if (ws.readyState !== WebSocket.OPEN) {
//         console.error("WebSocket is not open. State:", ws.readyState);
//         return;
//     }

//     ws.send(JSON.stringify({
//         type: "chat_message",
//         conversation_id: "conversationId",
//         content: content
//     }));
// }

// function handleEvent(event) {
//   if (event.type === "message") {
//     console.log("Received== :", event.data);
//   } else {
//     console.log("Received== :", event.data);
//   }
// }