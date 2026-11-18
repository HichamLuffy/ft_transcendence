import { customFetch } from "@/lib/utils"
import { useWebSocket } from "@/providers/WebSocketProvider"
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useLocation } from "react-router"

type ChatNotifData = {
    id: string,
    unreadMessages: number,
}

type ChatNotifContext = {
    data: ChatNotifData[]
    isError: boolean
    total_unread_messages: number
    update: (conversation_id: string) => void
}

const ChatNotif = createContext<ChatNotifContext | null>(null)

export default function ChatNotifProvider({ children }: { children: React.ReactNode }) {

    const location = useLocation()
    const { lastMessage } = useWebSocket()
    const [conversations, setConversations] = useState<ChatNotifData[]>([])
    const [isError, setIsError] = useState<boolean>(false)

    
    const count = conversations.filter(c => c.unreadMessages > 0).length

    
    const conversationReadCallback = useCallback(async (conversation_id: string) => {
        try {
            await customFetch(`chat/setRead?conversation_id=${conversation_id}`, { method: 'PATCH' })
            setConversations(convs => {
                const target = convs.find(c => c.id === conversation_id)
                
                if (!target || target.unreadMessages === 0) return convs

                return convs.map(c => c.id === conversation_id ? { ...c, unreadMessages: 0 } : c)
            })
        } catch {
            setIsError(true)
        }
    }, [])

    useEffect(() => {
        
        let cancelled = false

        const getUnreadConversations = async () => {
            try {
                const res = await customFetch("chat/unreads")
                if (cancelled) return

                const data: ChatNotifData[] = res.data
                const url = location.pathname.split('/')
                const id = (url[1] === 'messages' && url[2]) ? url[2] : ''

               
                setConversations(data.filter(e => e.id !== id))
                setIsError(false) 
            } catch {
                if (!cancelled) setIsError(true)
            }
        }

        getUnreadConversations()

        return () => { cancelled = true }

    }, [lastMessage, location.pathname])

    
    const value = useMemo(() => ({
        data: conversations,
        isError,
        total_unread_messages: count,
        update: conversationReadCallback,
    }), [conversations, isError, count, conversationReadCallback])

    return (
        <ChatNotif.Provider value={value}>
            {children}
        </ChatNotif.Provider>
    )
}


// eslint-disable-next-line react-refresh/only-export-components
export function useChatNotif() {
    const context = useContext(ChatNotif)

    if (!context)
        throw new Error("useChatNotif must be used inside ChatNotifProvider")

    return context
}