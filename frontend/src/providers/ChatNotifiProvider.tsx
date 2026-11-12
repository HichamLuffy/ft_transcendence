import { customFetch } from "@/lib/utils"
import { useWebSocket } from "@/providers/WebSocketProvider"
import React, { createContext, useContext, useEffect, useState } from "react"
import { useLocation } from "react-router"




type ChatNotifData = {
    id:string,
    unreadMessages: number,
}

type ChatNotifContext = {
    data: ChatNotifData[]
    isError: boolean
    total_unread_messages: number
    update: (conversation_id:string) => void
}

const ChatNotif = createContext<ChatNotifContext | null>(null)

export default function ChatNotifProvider ({children}: {children:React.ReactNode}){

    const location = useLocation();
    const {lastMessage} = useWebSocket()
    const [count, setCount] = useState(0)
    const [conversations, setConversations] = useState<ChatNotifData[]>([])
    const [isError, setIsError] = useState<boolean>(false)
    
    const getUnreadedConversations  = async () => {
        await customFetch("chat/unreads")
        .then((res) => 
            {
                const data: ChatNotifData[] = res.data;
                const url = location.pathname.split('/');
                const id = (url[1] === 'messages' && url[2]) ? url[2] : '';

                setConversations(data.filter(e=> e.id !== id))

            })
        .catch(() => setIsError(true))
    }
    
    const setConversationAsRead = async (conversation_id: string) => {
        await customFetch(`chat/setRead?conversation_id=${conversation_id}`, {method:'PATCH'})
        .then(() => {
            setConversations(convs => convs.map(c => { 
                if (c.id == conversation_id) c.unreadMessages = 0;
                return c;
            })) 
        })
        .catch(() => setIsError(true))
    }
    
    const conversationReadCallback = (conversation_id:string) => {
        setConversationAsRead(conversation_id);
    } 

    useEffect( () => {
        getUnreadedConversations();
    }, [lastMessage])
    
    useEffect(()=>{
        
        setCount(conversations.filter(c => c.unreadMessages > 0).length)
    },[conversations])


    return (
        <ChatNotif.Provider value={{data: conversations, isError:isError, total_unread_messages:count , update: conversationReadCallback}}>
            {children}
        </ChatNotif.Provider>
    )
}

export function useChatNotif(){
    const context = useContext(ChatNotif);

    if (!context)
        throw new Error ("use ChatNotif must be inside ChatNotifProvider");

    return context;
}