import { ChevronsLeft, MessageCircleOff, SendHorizontal } from "lucide-react"
import { useState, useEffect, useRef, useCallback } from "react"
import type { FormEvent, UIEvent } from "react"
import type { ConversationInfo } from "@/components/Conversation"
import Message, { type ChatMessage } from "@/components/messge"
import { customFetch } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider"
import { useNavigate } from "react-router"
import { useToast } from "@/providers/ToastProvider"
import { useWebSocket } from "@/providers/WebSocketProvider"
import { useChatNotif } from "@/providers/ChatNotifiProvider"
import { EmptyState } from "./common/EmptyState"
import Loading from "./common/Loading"

const PAGE_SIZE = 40

function ChatArea({ update_conversations, conversation_id }: { update_conversations: (conversation_id: string, content: string) => void, conversation_id: string }) {
    const user_id: string = useAuth().user?.user_id || ""

    const [conv, setConv] = useState<ConversationInfo | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [draft, setDraft] = useState("")
    const draftInputRef = useRef<HTMLTextAreaElement>(null)
    // const [index, setIndex] = useState<string | null>(null)
    const [convFound, setConvFound] = useState<boolean>(false)
    const messageRef = useRef<HTMLDivElement>(null)
    const navigate = useNavigate()


    const [initialLoading, setInitialLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const loadingRef = useRef(false) 
    const messagesBefore = useRef<string | null>(null)

    //----------custom ctx-----------
    const { showToast } = useToast()
    const { sendMessage, lastMessage } = useWebSocket()
    
    const { update: markRead } = useChatNotif()


    const showToastRef = useRef(showToast)
    useEffect(() => {
        showToastRef.current = showToast
    })

   
    const load_messages = useCallback(async (older: boolean) => {
        
        if (older) {
            if (loadingRef.current) return
            loadingRef.current = true
            setLoadingMore(true)
        }

        try {
            const res = await customFetch(
                `/chat/messages?conversation_id=${conversation_id}${(older && messagesBefore.current) ? `&before=${encodeURIComponent(messagesBefore.current)}` : ''}`
            )

            const loaded: ChatMessage[] = [...res.data]
            if (loaded.length < PAGE_SIZE) setHasMore(false)
            if (loaded.length > 0) messagesBefore.current = loaded[0].created_at

            setMessages((current) => {
                if (!older) return loaded
                
                const existing = new Set(current.map((m) => m.id))
                return [...loaded.filter((m) => !existing.has(m.id)), ...current]
            })
            
        } catch {
            showToastRef.current("failed to load messages", "error")
        } finally {
            if (older) {
                loadingRef.current = false
                setLoadingMore(false)

            }
        }
    }, [conversation_id])

    
    useEffect(() => {
        let cancelled = false
        messagesBefore.current = null;

        const fetchConversation = async () => {
            try {
                const res = await customFetch(`chat/conversation?id=${conversation_id}`)
                if (cancelled) return

                
                const data: ConversationInfo = { ...res.data }
                if (data.type === 'group')
                    data.target_id = `/trips/${data.target_id}`
                else if (data.type === 'pair')
                    data.target_id = `/profile/${data.target_id}`

                setConv(data)
                setConvFound(true)
                await load_messages(false)
            } catch {
                if (!cancelled) setConvFound(false)
            } finally {
                if (!cancelled) setInitialLoading(false)
            }
        }

        fetchConversation()
        return () => { cancelled = true }
    }, [conversation_id, load_messages])

    
    useEffect(() => {
        markRead(conversation_id)
    }, [conversation_id, markRead])

   
    const [prevLastMessage, setPrevLastMessage] = useState(lastMessage)
    if (lastMessage !== prevLastMessage) {
        setPrevLastMessage(lastMessage)

        if (
            lastMessage &&
            lastMessage.Conversation_id === conversation_id &&
            lastMessage.User_id !== user_id 
        ) {
            const serverId = (lastMessage as { id?: string }).id
            setMessages((current) => {
                
                if (serverId && current.some((m) => m.id === serverId)) return current
                const socket_msg: ChatMessage = {
                    id: serverId ?? crypto.randomUUID(),
                    content: lastMessage.content,
                    sender_id: lastMessage.User_id,
                    created_at: "now",
                    img: "none",
                    full_name: "me",
                }
                return [...current, socket_msg]
            })
        }
    }

    
    useEffect(() => {
        if (lastMessage && lastMessage.Conversation_id === conversation_id) {
            markRead(conversation_id)
        }
    }, [lastMessage, conversation_id, markRead])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return

        const tmp_id = crypto.randomUUID()
        const newMsg: ChatMessage = {
            id: tmp_id,
            content: text,
            sender_id: user_id,
            created_at: "now",
            img: "",
            full_name: "",
        }
        setMessages((current) => [...current, newMsg])
        setDraft("")
        if (draftInputRef.current) {
            draftInputRef.current.style.height = "auto"
        }

        await customFetch("/chat/message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                content: text,
                conversation_id: conversation_id,
            }),
        })
            .then((res) => {
                const server_id = res.data
                update_conversations(conversation_id, newMsg.content)
                setMessages((current) =>
                    current.map((msg) => (msg.id === tmp_id ? { ...msg, id: server_id } : msg))
                )
                if ((conv?.members.length ?? 0) > 1)
                    sendMessage({
                        Type: "Chat_message",
                        data: {
                            User_id: user_id,
                            Conversation_id: conversation_id,
                            Recipient_id: conv?.members.map((m) => m.id),
                            content: text,
                        },
                    })
            })
            .catch(() => {
                showToast("failed to send msg", "error")
            })
    }

    function handleScroll(event: UIEvent<HTMLDivElement>) {
        const container = event.currentTarget
        const atTop = container.scrollHeight + container.scrollTop - container.clientHeight < 5
        if (atTop && hasMore && !initialLoading) {
            load_messages(true)
        }
    }

    const navigateToTarget = () => {
        if (conv?.target_id)
            navigate(conv.target_id)
    }

    return (
        <section className="flex h-screen min-h-0 min-w-0 w-full flex-col overflow-hidden bg-background border-r-2">
            {initialLoading ? (
                <Loading className="m-auto" />
            ) : convFound ? (
                <>
                    <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-2 py-2 ">
                        <button
                            className={`lg:hidden p-1.5 hover:text-muted-foreground`}
                            onClick={() => navigate("/messages")}
                        >
                            <ChevronsLeft size={20}></ChevronsLeft>
                        </button>

                        {<img
                            referrerPolicy="no-referrer"
                            src={(conv && conv?.image) || "/default.png"}
                            alt=""
                            className="size-10 rounded-full object-cover cursor-pointer"
                            onClick={navigateToTarget}
                        />
                        }
                        <div
                            className="min-w-0"
                            onClick={navigateToTarget}
                        >
                            <h1 className="truncate font-semibold text-foreground select-none cursor-pointer">
                                {conv ? conv.name : "none"}
                            </h1>
                        </div>
                    </header>

                    <div
                        ref={messageRef}
                        className="flex min-h-0 min-w-0 flex-1 flex-col-reverse overflow-x-hidden overflow-y-auto px-4 py-6"
                        onScroll={handleScroll}
                    >
                        <div className="flex min-w-0 flex-col gap-1">
                            {loadingMore && <Loading className="mx-auto my-2" />}

                            {messages.length === 0 && !loadingMore ? (
                                <p className="m-auto text-sm  text-muted-foreground">
                                    Start the conversation
                                </p>
                            ) : (
                                messages.map((message, i) => {
                                    const member = conv?.members.find(
                                        (m) => m.id === message.sender_id
                                    )
                                    
                                    const isHead = messages[i - 1]?.sender_id !== message.sender_id

                                    return (
                                        <Message
                                            key={message.id}
                                            isHead={isHead}
                                            isGroup={conv?.type === 'group'}
                                            message={{
                                                ...message,
                                                full_name: member?.full_name || "unknown",
                                                img: member?.img || "/default.png",
                                            }}
                                        />
                                    )
                                })
                            )}
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex min-w-0 shrink-0 max-lg:mb-14 gap- border-t border-blue-100 bg-white p-4"
                    >
                        <textarea
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault()
                                    e.currentTarget.form?.requestSubmit()
                                    e.currentTarget.rows = 1
                                }
                            }}
                            ref={draftInputRef}
                            value={draft}
                            onChange={(event) => {
                                const input = event.target
                                setDraft(input.value)
                                input.style.height = "auto"
                                input.style.height = `${Math.min(input.scrollHeight, 128)}px`
                            }}
                            placeholder="Write a message..."
                            aria-label="Message"
                            maxLength={1024}
                            rows={1}
                            className="max-h-32 min-h-10 min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border border-border px-4 py-2 text-sm outline-none"
                        />
                        <button
                            type="submit"
                            aria-label="Send message"
                            className=" my-auto size-10 place-items-center  transition-opacity hover:opacity-60 disabled:opacity-50"
                            disabled={!draft.trim()}
                        >
                            <SendHorizontal className="text-[var(--accent-deep)]" size={36} />
                        </button>
                    </form>
                </>
            ) : (
                <EmptyState
                    title="404"
                    message="Conversation Not Found"
                    icon={MessageCircleOff}
                    className="m-auto"
                />
            )}
        </section>
    )
}

export default ChatArea