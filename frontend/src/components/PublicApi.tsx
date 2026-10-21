import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { Clipboard } from "lucide-react";



function PublicApi(){
    const { showToast } = useToast()


    const user = useAuth()
    const [apiKey, setApiKey] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const [generate, setGenerate] = useState(false)
    

    async function get_key()
    {
        try{
            const res = await customFetch('/users/me/api_key');
            setApiKey(await res.data)
            if (await res.data == '')
                setGenerate(true)
        }
        catch{
            setError(true)
        }
        finally{
            setIsLoading(false)
        }
    } 

    useEffect( () =>  {
        get_key();
    }, [])

    // if (error)
    //     return <p>failed to load the key</p>


    async function generateKey(){
        try{
            setIsLoading(true)
            const res = await customFetch('/users/me/api_key', {method:'POST'});
            setApiKey(await res.data)
            setGenerate(false)
        }
        catch{
            setError(true)
        }
        finally{
            setIsLoading(false)
        }
    }


    async function copyToClipboard(){
        await navigator.clipboard.writeText(apiKey)
        showToast('api key coppied', 'info')
    }

    return (
        <div>
            <h1 className="font-bold text-secondary-foreground text-lg flex justify-between uppercase">Public Api</h1>
            {   error 
                ? <p>failed</p>
                : isLoading 
                    ? <p>loading api key</p> 
                    : ( 
                        generate 
                        ? (<button 
                            className="border rounded-2xl " 
                            onClick={generateKey}>generate key</button>)
                        :   <div>
                                <h1>key:</h1> 
                                <input
                                    className="border cursor-not-allowed" 
                                    readOnly type="password" value={apiKey}
                                />
                                <button 
                                    className=" flex justify-center items-center border size-10 rounded-full hover:cursor-copy"
                                    onClick={copyToClipboard}
                                >
                                    <Clipboard></Clipboard>
                                </button> 
                                <button 
                                    className=" border rounded-b-2xl"
                                    onClick={generateKey}
                                >
                                    regenerate
                                </button>
                            </div>
                    )
            }

        </div>
    )
}

export default PublicApi