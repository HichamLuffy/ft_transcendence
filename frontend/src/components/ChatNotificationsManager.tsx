import { customFetch } from "@/lib/utils"
import React, { createContext, useEffect, useState } from "react"







type ConversationReadInfo = {
    id:string,
    unreadMessages: number,
}
const UnreadContext = createContext<string[]>([])

export default function ChatNotificationProvider ({children}: {children:React.ReactNode}){
    const [conversations, setConversations] = useState<ConversationReadInfo[]>([])
    const [isError, setIsError] = useState<boolean>(false)
    let unread_conv: number = 0;
    
    const getUnreadedConversations  = async () => {
        await customFetch("chat/conversation/unread")
        .then((res) => setConversations(res.data))
        .catch(() => setIsError(true))
    }
    
    const setConversationAsRead = async (conversation_id: string) => {
        await customFetch(`chat/read?conversation_id:${conversation_id}`, {method:'PATCH'})
        .then(()=> setConversations(convs => convs.filter(c => c.id != conversation_id)) )
        .catch(() => setIsError(true))
    }
    
    const conversationReadCallback = (conversation_id:string) => {
        setConversationAsRead(conversation_id);
    } 

    useEffect(() => {
        ()=>{
            unread_conv = conversations.length
        }
    }, [conversations])

    
    return (
        <UnreadContext.Provider value={{id, un}}>
            {children}
        </UnreadContext.Provider>
    )
}