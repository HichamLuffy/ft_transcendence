
import { customFetch } from "@/lib/utils"
import Button from "./common/Button";
import { useToast } from "@/providers/ToastProvider";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Modal from "./common/Modal";


function StartChatting({user_id}: {user_id: string})
{
    const {showToast} = useToast()
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [conversation_id, setConversationId] = useState<string | undefined>(undefined);
    // const [user_id, setUser_id] = useState<string | null>(null)
    useEffect(()=>{
        async function getConversation(){
            try
            {
                const res =  await customFetch(`/chat/conversation/check?user_id=${user_id}`, {
                    method:"GET"}
                )
                setConversationId(res.data)       
            }
            catch
            {
                setConversationId("None")
                // showToast("Try to start a conversation", "info")
            }
        
        }
        if (!conversation_id)
            getConversation()
    })
        

    async function startChat(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault()

        const message = new FormData(e.currentTarget).get("message");
        if (!message)
        {
            return
        }
        try
        {
            const res = await customFetch('/chat/conversation_pair', {
                method: "POST",
                headers:{
                    'content-type':'application/json'
                },
                body:JSON.stringify({
                    receiver: user_id,
                    init_msg: message
                })})
            showToast("Conversation Created", "success")

            navigate(`/messages/${res.data.id}`)
        }
        catch
        {
            showToast("failed to create Conversation", "error")
        }
    }


    return (
        <div>
            {
                !isOpen ?
                <Button className="border flex items-center gap-2 rounded-full"
          variant="secondary" onClick={()=>{
                    conversation_id && conversation_id != "None" ? navigate(`/messages/${conversation_id}`) : setIsOpen(true);
                }}>{conversation_id && conversation_id != "None" ? "Send Msg" : "Start Chat"}</Button>
                :
                <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Start a conversation" className="max-w-md">
                    <form onSubmit={startChat} className="flex items-center gap-2">
                        <input
                            type="text"
                            name="message"
                            placeholder="Enter a message"
                            autoFocus
                            className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                        />
                        <Button type="submit">send</Button>
                    </form>
                </Modal>
            
            
            }
            
        </div>
    )
}

export default StartChatting