
import Conversation, { type ConversationInfo } from "@/components/Conversation"
import ChatArea from "@/components/ChatArea"
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { customFetch } from "@/lib/utils";
import { useChatNotif } from "@/providers/ChatNotifiProvider";
import { useWebSocket } from "@/providers/WebSocketProvider";
import { EmptyState } from "@/components/common/EmptyState";

import { GlobeOff, MessageCircleDashedIcon } from "lucide-react";
import Loading from "@/components/common/Loading";



function ConversationPage(){

    const navigate = useNavigate()
    const { id } = useParams()
    const [conversations, setConversations] = useState<ConversationInfo[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(false)
    const chatNotif = useChatNotif()
    const {lastMessage} = useWebSocket()

    



    const sort_conversations = () => {
        setConversations(convs => [...convs].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime() ))
    }


    const reset_unread_count = ( conversation_id: string) => {
        setConversations((conversations) => conversations.map( conv => (conv.id === conversation_id) ? {...conv, unreadCount: 0} : conv))
    }

    const fetch_conversations = async () => {        
        setIsLoading(true);    
        await customFetch("/chat/conversations")
        .then((res) => {
            setConversations(res.data);
            sort_conversations();
            setError(false);
        })
        .catch(() => setError(true))
        .finally(() => setIsLoading(false))
    }

    useEffect(() => {
        fetch_conversations()
    }, [])

    const handle_select = (id: string) => {
        reset_unread_count(id);
        ChatNotif.update(id)
        navigate(`/messages/${id}`);
    }

    const  ChatNotif  = useChatNotif()

    const update_conversations = (conversation_id: string, content: string) => {

        setConversations((conn) => conn.map((c) => c.id === conversation_id ? {...c, lastMessage:content, updated_at: new Date().toISOString()} : c))
        sort_conversations();
    }
    
    useEffect(()=> {
        setConversations(convs => {
            return convs.map((conv)=>{
                const unreadCount = chatNotif.data.find((data) => data.id == conv.id)?.unreadMessages || 0;

                    conv.unreadCount = unreadCount
                
                return conv
            })
        })
        
        
        
        sort_conversations();

    }, [chatNotif.data])

    useEffect(() => {
        setConversations(convs => {
            return convs.map((conv) => {
                if (conv.id == lastMessage?.Conversation_id){
                    conv.updated_at = new Date().toISOString(); 
                    conv.lastMessage = lastMessage.content;
                }

                return conv;
            })
        })

    }, [lastMessage])

    

    const [searchDraft, setSearchDraft] = useState("")
    const [unreadFilter, setUnreadFilter] = useState(false)
    const [tripsFilter, settripsFilter] = useState(false)

    return (
        <main className="flex h-screen min-w-0 w-full overflow-hidden">

            <section className={`w-full lg:w-90 lg:border-r-2 ${id ? "hidden lg:flex lg:flex-col" : "flex flex-col"}`} >
                
                <label htmlFor="search for conversation" className="flex" >
                    <input
                        className="border rounded-full p-3  m-2 w-full"
                        type="text" 
                        placeholder="conversation name"
                        onChange={(e) => {setSearchDraft(e.currentTarget.value);}}
                    />
                </label>
                <label htmlFor="filters area" className="px-3 flex gap-1 mb-2">
                    <button 
                        className={`rounded-full border py-1 px-3 font-semibold text-sm ${unreadFilter ? 'bg-[var(--accent-light)]': ''}`}
                        onClick={() => {setUnreadFilter(!unreadFilter)}}
                    >
                    unread</button>
                    <button 
                        className={`rounded-full border py-1 px-3 font-semibold text-sm  ${tripsFilter ? 'bg-[var(--accent-light)]': ''}`}
                        onClick={() => {settripsFilter(!tripsFilter)}}
                    >
                    trips</button>
                </label>
                    <div className="flex flex-col flex-1 overflow-y-auto">
                {
                    isLoading ? <Loading className="m-auto"></Loading> :
                    error ? <EmptyState title="Crash" message="Something went wrong" icon={GlobeOff} className="m-auto"/> :
                    conversations.length > 0 
                    ?
                    conversations
                        .filter(conv => conv.name.includes(searchDraft))
                        .filter(conv => unreadFilter ? conv.unreadCount !== 0 : conv)
                        .filter(conv => tripsFilter ? conv.type === 'group' : conv)
                        .map(conv => <Conversation key={conv.id} onSelect={handle_select} conversation={conv} />)
                    : 
                    <EmptyState title="empty" message="You have no active conversations" icon={MessageCircleDashedIcon} className="m-auto" />
                }
                    </div>
            </section>
            <section className={`flex min-h-0 min-w-0 flex-1 overflow-hidden ${id ? "" : "hidden lg:flex"}`}>
                {id ? <ChatArea update_conversations={update_conversations} conversation_id={id}/> : <p className="select-none m-auto text-xs text-gray-500">select a conversation</p>}
            </section>
        </main>
    )
}

export default ConversationPage;