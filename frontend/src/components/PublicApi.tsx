import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { Clipboard, RefreshCcw } from "lucide-react";
import Loading from "./Loading";
import Button from "./common/Button";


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
            showToast("new API key generated", "success")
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
            <h1 
            className="mb-2 font-bold text-secondary-foreground text-lg flex justify-between uppercase"
            >
                Public Api
            </h1>
            {   error 
                ? <p>failed</p>
                
                : isLoading 
                    ? <Loading></Loading>
                    : ( 
                        generate 
                        ?   <Button 
                                className="" 
                                onClick={generateKey}>generate key
                            </Button>
                        :   <div
                            className="flex gap-3 items-center"
                            > 
                                <input
                                    className="border border-secondary/30 py-2 rounded-sm bg-secondary/25 text-center cursor-not-allowed" 
                                    readOnly type="password" value={apiKey}
                                />
                                
                                <Clipboard
                                    className="  size-8  hover:cursor-copy"
                                    onClick={copyToClipboard}
                                ></Clipboard>
                                
                                <div className="flex-1"></div>
                                <Button 
                                    onClick={generateKey}
                                >
                                    <RefreshCcw></RefreshCcw>
                                </Button>
                            </div>
                    )
            }

        </div>
    )
}

export default PublicApi