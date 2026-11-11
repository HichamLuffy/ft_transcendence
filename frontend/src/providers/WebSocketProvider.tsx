import { getUserToken } from "@/lib/get-user-token";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthProvider";

//  socket.send(JSON.stringify({
//         Type: "Join",
//         data: {
//             User_id: user?.user_id,
//             Conversation_id: conversation_id,
//             Recipient_id: Recipient_id,
//             content: "",
//         }
//     }))
type socketStatus = "connected" |"disconnected" | "error" | "loading"

export type socketMessage = {

            User_id: string,
            Conversation_id: string,
            Recipient_id: [string],
            content: string,
      
    }

interface ContextType {
  status:socketStatus
  lastMessage: socketMessage | null
  lastNotification: undefined | null
  sendMessage: (message:unknown) => boolean
  getSocketInstance: () => WebSocket | null
}


interface NotificationSocket{
    id: string
    receiver_id: string
    title: string
    body: string
    is_read: boolean
    is_seen: boolean
}

interface MessageSocket {
  user_id: string
  onversation_id: string | null
  recipient_id: string   | null
  content: string
}


interface SocketResponse {
  type: string // message 
  data: MessageSocket  | NotificationSocket// data
}

const WebSocketContext = createContext<ContextType | undefined>(undefined);

export default function WebSocketProvider({ children }: {children: React.ReactNode}) {
  const socketRef = useRef<WebSocket>(null);

  const [status, setStatus] = useState<socketStatus>("loading");
  const [lastMessage, setLastMessage] = useState<socketMessage | null>(null);
  const [lastNotification, setLastNotification] = useState(null);
  const [token, setToken] = useState<string| null>(null)

  const { user} = useAuth() 

  useEffect(()=>{
    const init = async ( ) => {
      try{
        setStatus("loading")
        setToken(await getUserToken())
      }
      catch(err){
        console.log(err);
        
        setStatus("error")
      }
    }

    init()
  }, [])

  useEffect(() => {
    if (!token) return ;
    
  // const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const protocol = "wss:";
  const socket = new WebSocket(`${protocol}//${window.location.host}/realTime/ws?token=${encodeURIComponent(token)}`);
//     const socket = new WebSocket(
//     `wss://localhost:8443/realTime/ws?token=${encodeURIComponent(token)}`
// );
    
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("connected");
    };

      socket.onmessage = (event) => {
      try {
          const response = JSON.parse(event.data);

          console.log("Received:", response);

          switch (response.Type) {
              case "Chat_message":
                  setLastMessage(response.data);
                  break;

              case "Notification":
                  console.log("╔══════════════════════════════════╗");
                  console.log("║       🔔 NOTIFICATION EVENT      ║");
                  console.log("╠══════════════════════════════════╣");
                  console.log("📩 Data:", response.data);
                  console.log("╚══════════════════════════════════╝");

                  setLastNotification(response.data);
                  break;

              default:
                  console.warn("Unknown event type:", response.Type);
          }

      } catch (error) {
          console.error("Invalid WebSocket message:", error);
      }
  };

    socket.onerror = () => {
      setStatus("error");
    };

    socket.onclose = () => {
      if (socketRef.current === socket) {
        socketRef.current = null;
        setStatus("disconnected");
      }
    };

    return () => {
      if (socketRef.current === socket) {
        socketRef.current = null;
      }

      socket.close();
    };
  }, [token]);

  function sendMessage(message:unknown) {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.error("WebSocket is not connected.");
      return false;
    }

    socket.send(JSON.stringify(message));
    return true;
  }

  function getSocketInstance(){
    return socketRef.current
  }
  return (
    <WebSocketContext.Provider value={{status, getSocketInstance, sendMessage, lastMessage, lastNotification}}>
      {children}
    </WebSocketContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWebSocket() {
  const context = useContext(WebSocketContext);

  if (!context) {
    throw new Error(
      "useWebSocket must be used inside WebSocketProvider"
    );
  }

  return context;
}