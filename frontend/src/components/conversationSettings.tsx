import type { ConversationInfo } from "@/components/Conversation"
import Modal from "./common/Modal"

import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider"




function ConversationSettings({conv, open, closeCallBack, updateUserCallBack}:{conv: ConversationInfo, open:boolean, closeCallBack:() => void, updateUserCallBack:(user:{id:string, isBlocked:boolean})=>void})
{

    const { user } = useAuth()
    const { showToast } = useToast()
    


    async function block_unblock_user( target_id: string,  newState:boolean){
        try{
            const res = await customFetch(`/chat/block_unblock_user?conversation_id=${conv.id}&target_user=${target_id}`, {method: 'PATCH'})
            updateUserCallBack({id:target_id, isBlocked:newState})
            showToast(`user ${res.message}`, "success")


        }
        catch{
            showToast(`failed to ${newState ? 'block': 'unblock'} ${target_id}`, "error")
        }
        
    }

    return (
        <Modal title="Conversation Settings" open={open} onClose={closeCallBack}>
            <div className="overflow-y-scroll max-h-50">

                {conv?.members.map((m) => (
                    m.id != user?.user_id &&
                    <div  className="flex gap-2 px-3 mb-3 " key={m.id}>
                        <img src={m.img || '/default.png'} />
                        <h1 className="flex-1">{m.full_name}</h1>
                        <button 
                            className={`rounded-2xl border px-4 py-1 ${m.isBlocked ? 'bg-white text-[var(--accent-deep)]' : 'bg-[var(--destructive)] text-white' }`}
                            onClick={() => block_unblock_user(m.id, !m.isBlocked)}
                            > 
                            {m.isBlocked ? 'unblock' : 'block'}
                        </button>
                    </div>))
                }
            </div>
        </Modal>
    )
}

export default ConversationSettings;