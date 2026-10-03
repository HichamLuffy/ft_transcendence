
import Conversation, { type ConversationData } from "@/components/Conversation"
import ChatArea from "@/components/ChatArea"
import StartChatting from "@/components/StartChatting";
import { Search, MessageCircle } from "lucide-react"
import { useEffect, useState } from "react";
import Button from "@/components/common/Button";
import { useNavigate, useParams } from "react-router";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import {type Conv_params} from "@/components/Conversation"




function MessagesPage() {
    const navigate = useNavigate()
    const {id} = useParams()
    // console.log(id);
    const [conversation_ids, setConversationIds] = useState<string[]>([]);

    
    const [search, setSearch] = useState("")
    

    useEffect(()=>{
        async function updateConversations(){
            const res = await customFetch('/chat/conversation_ids');
            setConversationIds(res.data);
        }
        updateConversations();
    }, [])



    return (
        <div>

            <main className="h-screen overflow-hidden bg-blue-50 md:flex">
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
                        
                            {conversation_ids.length > 0 
                            ? conversation_ids.map(
                                (conv_id: string) => (
                                    <Conversation key={conv_id} onSelect={(id)=>{navigate(`/messages/${id}`)}} id={conv_id} /> 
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

                {/* {selectedConversation ? (
                    <ChatArea conversation={selectedConversation}  />
                ) : (
                    <section className="hidden flex-1 items-center justify-center bg-blue-50 md:flex">
                        <p className="text-sm text-muted-foreground">Select a conversation</p>
                    </section>
                )} */}
                {/* <Conversation id="1" image="test" title="test" lastMessage="this is a message" unreadCount={3} onSelect={(conv) => console.log(conv)}/>
                <Conversation id="2" image="test" title="test" lastMessage="this is a message" unreadCount={1} onSelect={(conv) => console.log(conv)}/>
                <Conversation id="3" image="test" title="test" lastMessage="this is a message" unreadCount={99} onSelect={(conv) => console.log(conv)}/> */}
            </main>
        </div>

    )
    
}

export default MessagesPage;