import { customFetch } from "@/lib/utils"
import { useWebSocket } from "@/providers/WebSocketProvider"
import React, { createContext, useContext, useEffect, useState } from "react"




type ChatNotifData = {
    id:string,
    unreadMessages: number,
}

type ChatNotifContext = {
    data: ChatNotifData[]
    isError: boolean
    update: (conversation_id:string) => void
}

const ChatNotif = createContext<ChatNotifContext | null>(null)

export default function ChatNotifProvider ({children}: {children:React.ReactNode}){
    
    const {lastMessage} = useWebSocket()
    const [activeConv, setActiveConv] = useState<string>('')
    
    const [conversations, setConversations] = useState<ChatNotifData[]>([])
    const [isError, setIsError] = useState<boolean>(false)
    
    const getUnreadedConversations  = async () => {
        await customFetch("chat/unreads")
        .then((res) => {
            const convs: [ChatNotifData] = res.data;
            const notifications =  convs.map(c => {
                if (c.id === activeConv) c.unreadMessages = 0;
                return c;
            })
            setConversations(notifications)
        })
        .catch(() => setIsError(true))
    }
    
    const setConversationAsRead = async (conversation_id: string) => {
        await customFetch(`chat/setRead?conversation_id=${conversation_id}`, {method:'PATCH'})
        .then(() => {
            setConversations(convs => convs.filter(c => c.id != conversation_id)) 
            // console.log(conversations)
        })
        .catch(() => setIsError(true))
    }
    
    const conversationReadCallback = (conversation_id:string) => {
        setActiveConv(conversation_id)
        setConversationAsRead(conversation_id);
    } 

    useEffect(() => {
        getUnreadedConversations();

    }, [lastMessage])



    
    return (
        <ChatNotif.Provider value={{data: conversations, isError:isError, update: conversationReadCallback}}>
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