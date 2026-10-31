
// import { useEffect, useRef, useState, useCallback } from "react";

// type ConnectionStatus = "connecting" | "connected" | "disconnected";

// export function useWebSocket(url: string) {
//   const socketRef = useRef<WebSocket | null>(null);
//   const [status, setStatus] = useState<ConnectionStatus>("connecting");
//   const [lastMessage, setLastMessage] = useState<unknown>(null);

//   useEffect(() => {
//     const socket = new WebSocket(url);
//     socketRef.current = socket;

//     socket.onopen = () => {
//       setStatus("connected");
//     };

//     socket.onmessage = (event: MessageEvent) => {
//       try {
//         setLastMessage(JSON.parse(event.data));
//       } catch {
//         setLastMessage(event.data);
//       }
//     };

//     socket.onclose = () => {
//       setStatus("disconnected");
//     };

//     socket.onerror = (error) => {
//       console.error("WebSocket error:", error);
//     };

//     return () => {
//       socket.close();
//       socketRef.current = null;
//     };
//   }, [url]);

//   const sendMessage = useCallback((message: unknown) => {
//     const socket = socketRef.current;

//     if (socket?.readyState === WebSocket.OPEN) {
//       socket.send(JSON.stringify(message));
//     }
//   }, []);

//   return { status, lastMessage, sendMessage };
// }
