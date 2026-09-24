
import { customFetch } from "@/lib/utils"
import Button from "./common/Button";
import { useToast } from "@/providers/ToastProvider";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Card from "./common/Card";


function StartChatting({full_name}: {full_name: string})
{
    const {showToast} = useToast()
    const navigate = useNavigate()

    const [user_id, setUser_id] = useState<string | null>(null)
    const [isOpen, setIsOpen] = useState<boolean>(false);


    useEffect(() => {
        async function getUserId() {
            const response = await customFetch(`/users/?q=${full_name}&page_size=1`)
            const user = response.data.users?.find((user) => user.profile.full_name === full_name)
            if (!user)
            {
                showToast("user not found", "error")
                // return ;
            }
            else
            {
                showToast(`user found \"${user.id}\"`, 'success')
                setUser_id(user.id)
            }
        }

        getUserId()
    }, [])

    // const response =  customFetch(`/users/q=${full_name}&page_size=1`)
    // // const real_user = response.data.users.find((user) => user.full_name == full_name);
    // // if (!real_user){
    // //     showToast("User Not Found", "error")
    // // }
        

    async function startChat(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault()

        const message = new FormData(e.currentTarget).get("message");
        if (!message)
        {
            return
        }
        console.log(message)
        try
        {

            const response = customFetch('/chat/conversation_pair', {
                method: "POST",
                headers:{
                    'content-type':'application/json'
                },
                body:JSON.stringify({
                    receiver: user_id,
                    init_msg: message
                })})
            console.log(response)
            navigate('/messages')
        }
        catch
        {
            showToast("failed to create Conversation", "error")
        }
    }




    if (!user_id)
        return   
        <div>
            <h1>loading ...</h1>
        </div>

    return (
        <div>
            {
                !isOpen ?
                <Button onClick={()=>setIsOpen(true)}>Chat</Button>
                :
                
                <Card className="w-100 h-20">
                    <button type="button" onClick={()=>setIsOpen(false)} className="justify-end" >X</button>   
                    <form onSubmit={startChat}>
                        <input type="text" name="message" placeholder="Enter a message" />
                        <Button type="submit">send</Button>
                    </form>
                </Card>
            
            
            }
            
        </div>
    )
}

export default StartChatting