import { Check, CircleCheck, Forward, RefreshCw, Send, SendHorizonal} from "lucide-react";
import {useEffect, useState } from "react";
import Modal from "../common/Modal";
import Conversation from "../Conversation";
import { customFetch } from "@/lib/utils";
import Loading from "../Loading";


interface Conversation {
    id: string,
    title: string,
    img: string,
    selected?: boolean
}

type MessageFormat = {
    place_id: string,
    message: string,
    convs: string[],
}

export default function SharePlace({place_id}:{place_id:string}){
    const [open, setOpen] = useState(false);
    const [convs, setConvs] = useState<Conversation[] | null>(null)
    const [isLoading, setLoading] = useState(true)
    const [isError, setError] = useState(false);
    const [search, setSearch] = useState<string>('')
    const [message, setMessage] = useState<string>('')
    const [count, setCount] = useState<number>(0)


    const fetch_conversations = () => {
        setLoading(true)
        setError(false)
        customFetch('chat/conversations/share')
        .then((res)=>{
            const data : Conversation[] = res.data
            setConvs(data.map((conv) => ({ ...conv, selected: false,})));
        })
        .catch(() => {
            setError(true)
        })
        .finally(() => {
            setLoading(false)
        })
    }

    useEffect(() => fetch_conversations(), [open])

    const reset_all = () => {
        if (open === false){
            setConvs(null)
            setCount(0)
        }
    }
    useEffect(reset_all, [open])

    
    function selectConv(conv_id: string)
    {
        setConvs(prev => {
            if (!prev) return null;
            const newConvs =  prev.map(conv => {
                if (conv.id === conv_id && (count < 5 || (count >= 5 && conv.selected))) {
                    return {...conv, selected: !conv.selected}
                }
                return conv;
            }
            )
        
            setCount(newConvs?.filter(c => c.selected).length || 0);
            return newConvs;   
        }
        )
    }

    async function share(){
        if (!convs || count == 0)
            return
        
        let payload: MessageFormat = {
            convs: convs?.filter(e => e.selected).map(e => e.id),
            message: message,
            place_id: place_id
        };
        payload.convs = convs?.filter(e => e.selected).map(e => e.id)
        await customFetch('/chat/share', {
            method:'POST',
            headers: {'Content-Type': "application/json"},
            body: JSON.stringify(payload)
        })
        .then(()=> setOpen(false))
        // .catch(()=> sh)
    }
    


    return (
        <div>
            <Forward 
                className={`text-[var(--accent-light)] hover:text-[var(--accent-deep)]`}
                onClick={() => {setOpen(true); fetch_conversations}}    
            />
            <Modal className="" open={open} onClose={()=> {setOpen(false)}} >
                <div className="flex gap-3" >
                    <h1 className="font-bold ">Share place with</h1>
                    <p className="">{count}/5</p>
                </div>

                <input type="text" onChange={(e)=> {setSearch(e.currentTarget.value)}} placeholder="search..." className="border-3 rounded-4xl p-3 my-3 w-full" />
                
                
                {isLoading ? <Loading></Loading> :
                    isError ? <RefreshCw onClick={fetch_conversations} className="text-red-400" /> : 
                    <div className=" grid grid-cols-4 max-h-200 overflow-y-scroll gap-1  ">
                        {convs?.filter(conv => conv.title.includes(search) )
                        .map((e) => 
                            
                            <div key={e.id} className={` flex flex-col items-center gap-2 px-3 py-2 mx-15  rounded-4xl`}
                            onClick={() => selectConv(e.id)} 
                            >
                                <div className="size-30 flex  items-center justify-items-center relative">
                                    <img className={`size-30 select-none rounded-full ${e.selected ? 'opacity-45' : ''}`} src={e.img || '/default.png'}  />
                                    {e.selected && (
                                        <CircleCheck size={27} fill="pink" strokeWidth={2} className={`absolute text-[var(--accent)]  ml-20 mt-20 `} />
                                    )}
                                </div>
                                <p className="select-none">{e.title.substring(0, 7)}</p>
                            </div>)}
                    </div>
                }
                <div className="flex justify-center items-center">
                    <input onChange={(e)=>{setMessage(e.currentTarget.value)}} type="text" placeholder="message" className="border-2 rounded-4xl p-3 my-3 w-full" />
                    <SendHorizonal className="size-10 text-[var(--accent-deep)]" />
                </div>
                
            </Modal>
        </div>
    )
}