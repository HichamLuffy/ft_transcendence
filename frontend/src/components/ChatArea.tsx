import { Send, Settings } from "lucide-react"
import { useState, useEffect, useRef} from "react"
import type { FormEvent, UIEvent } from "react"
import type { ConversationInfo } from "@/components/Conversation"
import Message, {type ChatMessage} from "@/components/messge"
import { customFetch } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider"
import { useNavigate, useParams } from "react-router"
import { useToast } from "@/providers/ToastProvider"
import ConversationSettings from "@/components/conversationSettings"






function ChatArea({update_conversations, conversation_id }: { update_conversations: (conversation_id:string, content:string ) => void ,  conversation_id: string }) {

    // check if this is draft Conversation
    // console.log(conversation_id)
    const  user_id: string = useAuth().user?.user_id || ""

    const [conv, setConv] = useState<ConversationInfo>()
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [draft, setDraft] = useState("")
    const draftInputRef = useRef<HTMLTextAreaElement>(null)
    const navigate = useNavigate()
    const [index, setIndex] = useState(1);
    const [loading, setLoading] = useState(false)
    const [convFound, setConvFound] = useState<boolean>(false);
    const { showToast } = useToast()
    const [isConvBlocked, setIsConvBlocked] = useState(false)
    const [isBlockedUser, setIsBlockedUser] = useState(false)

    const [showSettings, setShowSettings] = useState(false)

    const messageRef = useRef<HTMLDivElement>(null)





    async function load_messages(page: number){
        if (loading) return

        setLoading(true)
        try {
            const msgData = await customFetch(`/chat/messages?conversation_id=${conversation_id}&index=${page}`)
            const loadedMessages = [...msgData.data]

            setMessages((currentMessages) => page === 1
                ? loadedMessages
                : [...loadedMessages, ...currentMessages]
            )

            setIndex(page)
        } finally {
            setLoading(false)
        }
    }

    async function fetchConversation() {
        try
        {
            const convData = await customFetch(`chat/conversation?id=${conversation_id}`)
            await load_messages(1)
            await customFetch(`chat/conversation/last_read_at?conversation_id=${conversation_id}`, {method:'PATCH'})
            setConv(await convData.data)
            setIsBlockedUser(await convData.data?.isBlockedUser)
            // showToast(`----- ${isBlockedUser}`, 'info')
            setConvFound(true)
        }
        catch{
            showToast("failed to get Conversation", "error")
        }

    }

    useEffect(()=> {
        setMessages([])
        setIndex(1)
        fetchConversation()
    }, [conversation_id])


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return
        let tmp_id = crypto.randomUUID();

        const newMsg : ChatMessage = {id:tmp_id, content: text, sender_id: user_id, created_at:"now", status:"sending" }
        setMessages((currentMessages) => [...currentMessages, newMsg])
        setDraft("")
        if (draftInputRef.current) {
            draftInputRef.current.style.height = "auto"
        }
        try
        {
            // need more improvement in UX
            // try{

                const res = await customFetch("/chat/message", {
                    method:"POST",
                    headers:{
                        'Content-Type':"application/json",
                    },
                    body: JSON.stringify({
                        content:text,
                        conversation_id:conversation_id,
                    })
                })

                tmp_id = res.data.id
            // }
            update_conversations(conversation_id, newMsg.content)
            setMessages((messages) => messages.map((msg) => msg.id == newMsg.id ? {...msg, id: tmp_id} : msg ))
        }
        catch
        {

        }

    }


    function handleScroll(event: UIEvent<HTMLDivElement>) {
        const container = event.currentTarget
        // flex-col-reverse: scrollTop is 0 at the bottom and negative going up
        const atTop = container.scrollHeight + container.scrollTop - container.clientHeight < 5
        if (atTop && !loading) {
            // console.log("User reached the top")

            load_messages(index + 1)
        }
    }

    function updateUserCallBack(user:{id:string, isBlocked:boolean}){

        setConv((conversation) => {
            return {
                ...conversation,
                members: conversation.members.map((m) =>
                    m.id === user.id
                        ? { ...m, isBlocked: user.isBlocked }
                        : m
                )
            };
        });
    }

    let message_sender_id = ""


    return (
        <section className="flex h-screen min-h-0 min-w-0 w-full flex-col overflow-hidden bg-background">
            {convFound ? (

                <>
                    {showSettings &&
                        <ConversationSettings
                            conv={conv}
                            open={showSettings}
                            closeCallBack={() => {setShowSettings(false)}}
                            updateUserCallBack={updateUserCallBack}
                        >
                        </ConversationSettings>
                    }
                    <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-4 py-3 ">
                    <button className={`md:hidden border-2 rounded-4xl p-1.5 hover:text-muted-foreground`} onClick={() => navigate('/messages')}>
                        back
                    </button>
                    <img
                        referrerPolicy="no-referrer"
                        src={conv && conv?.image || "/default.png"}
                        alt=""
                        className="size-10 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate font-semibold text-foreground">
                            {conv ? conv.name : "none"}
                        </h1>
                        <p className="text-xs text-muted-foreground">Conversation</p>
                    </div>
                    { <Settings onClick={() => setShowSettings(true)}></Settings>}
                    </header>

                    <div ref={messageRef} className="flex min-h-0 min-w-0 flex-1 flex-col-reverse overflow-x-hidden overflow-y-auto px-4 py-6"
                        onScroll={handleScroll}>
                        <div className="flex min-w-0 flex-col gap-1">
                        {messages.length === 0 ? (
                            <p className="m-auto text-sm text-muted-foreground">
                                Start the conversation
                            </p>
                        ) : (

                                messages.map((message, index) => {
                                    const member =  conv?.members.find((m) => m.id === message.sender_id);
                                    let isHead = false;
                                    if (message_sender_id !== member?.id)
                                    {
                                        message_sender_id = member?.id || '';
                                        isHead = true;
                                    }

                                    message.sender_id = member?.id || ''
                                    message.full_name = member?.full_name || "unknown";
                                    message.img = member?.img || "/default.png";

                                    return <Message key={message.id} message={message} isHead={isHead} />
                                })
                        )}
                        </div>
                    </div>

                    {!isBlockedUser && <form
                        onSubmit={handleSubmit}
                        className="flex min-w-0 shrink-0 max-md:mb-14 gap-2 border-t border-blue-100 bg-white p-4"
                    >
                        <textarea
                            onKeyDown={(e)=> {if (e.key === "Enter" && !e.shiftKey) {e.preventDefault(); e.currentTarget.form?.requestSubmit(); e.currentTarget.rows=1}}}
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
                            className="grid size-10   place-items-center rounded-full bg-[var(--accent)] transition-opacity hover:opacity-90 disabled:opacity-50"
                            disabled={!draft.trim()}
                        >
                            <Send size={16} />
                        </button>
                    </form>}
                </>)
                :
                <>
                    <h1 className="m-auto" >Conversation Not Found</h1>

                </>
            }
        </section>
    )
}

export default ChatArea