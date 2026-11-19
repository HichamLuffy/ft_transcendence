import Conversation, { type ConversationInfo } from "@/components/Conversation"
import ChatArea from "@/components/ChatArea"
import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router"
import { customFetch } from "@/lib/utils"
import { useChatNotif } from "@/providers/ChatNotifiProvider"
import { useWebSocket } from "@/providers/WebSocketProvider"
import { EmptyState } from "@/components/common/EmptyState"

import { GlobeOff, MessageCircleDashedIcon } from "lucide-react";
import Loading from "@/components/common/Loading";

function ConversationPage() {

    const navigate = useNavigate()
    const { id } = useParams()
    const [conversations, setConversations] = useState<ConversationInfo[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const chatNotif = useChatNotif()
    const { lastMessage } = useWebSocket()

    const [searchDraft, setSearchDraft] = useState("")
    const [unreadFilter, setUnreadFilter] = useState(false)
    const [tripsFilter, settripsFilter] = useState(false)

    useEffect(() => {
        let cancelled = false

        const fetch_conversations = async () => {
            try {
                const res = await customFetch("/chat/conversations")
                if (cancelled) return
                setConversations(res.data)
                setError(false)
            } catch {
                if (!cancelled) setError(true)
            } finally {
                if (!cancelled) setIsLoading(false)
            }
        }

        fetch_conversations()
        return () => { cancelled = true }
    }, [])

    const [prevLastMessage, setPrevLastMessage] = useState(lastMessage)

    if (lastMessage !== prevLastMessage) {
        setPrevLastMessage(lastMessage)

        if (lastMessage) {
            setConversations(convs => convs.map(conv =>
                conv.id === lastMessage.Conversation_id
                    ? {
                        ...conv,
                        updated_at: new Date().toISOString(),
                        lastMessage: lastMessage.content,
                    }
                    : conv
            ))
        }
    }

  
    const update_conversations = (conversation_id: string, content: string) => {
        setConversations(convs => convs.map(c =>
            c.id === conversation_id
                ? { ...c, lastMessage: content, updated_at: new Date().toISOString() }
                : c
        ))
    }

    const handle_select = (conversation_id: string) => {
        chatNotif.update(conversation_id)
        navigate(`/messages/${conversation_id}`)
    }

    const visibleConversations = useMemo(() => {
        const unreadById = new Map(chatNotif.data.map(c => [c.id, c.unreadMessages]))

        return conversations
            .map(conv => ({ ...conv, unreadCount: unreadById.get(conv.id) ?? 0 }))
            .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
            .filter(conv => conv.name.includes(searchDraft))
            .filter(conv => !unreadFilter || conv.unreadCount !== 0)
            .filter(conv => !tripsFilter || conv.type === 'group')
    }, [conversations, chatNotif.data, searchDraft, unreadFilter, tripsFilter])

    return (
        <main className="flex h-screen min-w-0 w-full overflow-hidden">

            <section className={`w-full lg:w-90 lg:border-r-2 ${id ? "hidden lg:flex lg:flex-col" : "flex flex-col"}`} >

                <label htmlFor="search for conversation" className="flex" >
                    <input
                        className="border rounded-full p-3  m-2 w-full"
                        type="text"
                        placeholder="conversation name"
                        onChange={(e) => { setSearchDraft(e.currentTarget.value) }}
                    />
                </label>
                <label htmlFor="filters area" className="px-3 flex gap-1 mb-2">
                    <button
                        className={`rounded-full border py-1 px-3 font-semibold text-sm ${unreadFilter ? 'bg-(--accent-light)' : ''}`}
                        onClick={() => { setUnreadFilter(!unreadFilter) }}
                    >
                        unread</button>
                    <button
                        className={`rounded-full border py-1 px-3 font-semibold text-sm  ${tripsFilter ? 'bg-[var(--accent-light)]' : ''}`}
                        onClick={() => { settripsFilter(!tripsFilter) }}
                    >
                        trips</button>
                </label>
                <div className="flex flex-col flex-1 overflow-y-auto">
                    {
                        isLoading ? <Loading className="m-auto"></Loading> :
                            error ? <EmptyState title="Crash" message="Something went wrong" icon={GlobeOff} className="m-auto" /> : 
                                conversations.length > 0
                                    ?
                                    visibleConversations.map(conv =>
                                        <Conversation key={conv.id} onSelect={handle_select} conversation={conv} />
                                    )
                                    :
                                    <EmptyState title="empty" message="You have no active conversations" icon={MessageCircleDashedIcon} className="m-auto" />
                    }
                </div>
            </section>
            <section className={`flex min-h-0 min-w-0 flex-1 overflow-hidden ${id ? "" : "hidden lg:flex"}`}>
                {/* CHANGE: key={id} remounts ChatArea when the conversation changes, which resets its state */}
                {id
                    ? <ChatArea key={id} update_conversations={update_conversations} conversation_id={id} />
                    : <p className="select-none m-auto text-xs text-gray-500">select a conversation</p>}
            </section>
        </main>
    )
}

export default ConversationPage