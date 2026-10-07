
import Conversation, { type ConversationInfo } from "@/components/Conversation"
import ChatArea from "@/components/ChatArea"
import StartChatting from "@/components/StartChatting";
import { Search, MessageCircle, Car } from "lucide-react"
import { useContext, useEffect, useState } from "react";
import Button from "@/components/common/Button";
import { useNavigate, useParams } from "react-router";
import { customFetch } from "@/lib/utils";
import { ToastProvider, useToast } from "@/providers/ToastProvider";





function MessagesPage() {
    const navigate = useNavigate()
    const {id} = useParams()
    // console.log(id);
    const [conversations, setConversations] = useState<ConversationInfo[]>([]);
    


    
    
    const [search, setSearch] = useState("")
    

    useEffect(()=>{
        async function updateConversations(){
            const res = await customFetch('/chat/conversations');
            setConversations(res.data);
        }
        updateConversations();
    }, [])


    function set_unreadCount_to_zero(conversation_id: string){
        setConversations((prev) => 
            prev.map((conv) => conv.id == conversation_id ? {...conv, unreadCount: 0} : conv)
        )
    }


    return (
        <div>
            <ConversationPage/>
            {/* <main className="h-screen overflow-hidden bg-blue-50 md:flex">
                <section className="flex min-h-screen w-full flex-col border-r border-blue-100 bg-white md:block md:w-80" >
                    <header className="border-b border-blue-100 px-4 pb-4 pt-5">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-primary">Inbox</p>
                                <h1 className="text-xl font-bold text-foreground">Messages</h1>
                            </div>
                            <span className="grid size-9 place-items-center rounded-full bg-blue-100 text-primary">
                                <MessageCircle size={18} />
                            </span>
                        </div>
                        <label className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-muted-foreground">
                            <Search size={16} />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search conversations"
                                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                                />
                        </label>
                    </header>
                    <div className="flex-1 overflow-y-auto">  
                        {conversations.length > 0 
                        ? conversations.map(
                            (conv) => (

                                <Conversation
                                    key={conv.id} 
                                    onSelect={
                                        (id) => {
                                            set_unreadCount_to_zero(id);
                                            navigate(`/messages/${id}`); 
                                        }
                                    } 
                                    id={conv.id} /> 
                            )
                        )
                        : 
                        (
                            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                                No conversations found
                            </p>
                        )}
                    </div>
                </section>
                {id ? 
                    <ChatArea conv_id={id}/>

                : 
                    <section className="hidden flex-1 items-center justify-center bg-blue-50 md:flex">
                        <p className="text-sm text-muted-foreground">Select a conversation</p>
                    </section>
                }

            </main> */}
            
        </div>

    )
    
}

export default MessagesPage;


export function ConversationPage(){

    const navigate = useNavigate()
    const {id} = useParams()
    const { showToast }  = useToast()
    const [conversations, setConversations] = useState<ConversationInfo[]>([]);

    const sort_conversations = () => {
        setConversations(convs => [...convs].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime() ))
    }


    const reset_unread_count = ( conversation_id: string) => {
        setConversations((conversations) => conversations.map( conv => (conv.id === conversation_id) ? {...conv, unreadCount: 0} : conv))
    }

    const fetch_conversations = async () => {
        try{
            
            const res = await customFetch("/chat/conversations");
            setConversations(res.data);
            sort_conversations();
            showToast("Conversation Loaded", "success")
        }
        catch{
            showToast("failed to fetch conversations", "error")
        }
    }

    useEffect(() => {
        fetch_conversations()
    }, [])

    const handle_select = (id: string) => {
        reset_unread_count(id);
        navigate(`/messages/${id}`);
    }

    const update_conversations = (conversation_id: string, content: string) => {

        setConversations((conn) => conn.map((c) => c.id === conversation_id ? {...c, lastMessage:content, updated_at: new Date().toISOString()} : c))
        sort_conversations();
        
    }


    return (
        <main className={`flex h-screen w-full`}>

            <section className={`w-full md:w-90 md:border-r-2 ${id ? "hidden md:flex md:flex-col" : "flex flex-col"}`} >
            
                {conversations.length > 0 ? conversations.map(conv => <Conversation key={conv.id} onSelect={handle_select} conversation={conv} /> ) : <p className="m-auto">Found No Conversation</p>}
            </section>
            <section className={`flex w-full ${id ? "" : "hidden md:flex"} `}>
                {id ? <ChatArea update_conversations={update_conversations} conv_id={id}/> : <p className="m-auto">select a conversation</p>}
            </section>
        </main>
    )


}