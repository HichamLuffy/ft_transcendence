import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { Clipboard, Delete, DeleteIcon, RefreshCcw, RemoveFormatting, Trash } from "lucide-react";
import Loading from "./Loading";
import Button from "./common/Button";


function PublicApi(){
    const { showToast } = useToast()


    const user = useAuth()
    const [apiKey, setApiKey] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    // const [generate, setGenerate] = useState(false)
    

    async function get_key()
    {
        try{
            const res = await customFetch('/users/me/api_key');
            setApiKey(await res.data)
            setError(false)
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



    async function generateKey(){
        try{
            setIsLoading(true)
            const res = await customFetch('/users/me/api_key', {method:'POST'});
            setApiKey(await res.data)
            showToast("new API key generated", "success")
            setError(false)
        }
        catch{
            setError(true)
        }
        finally{
            setIsLoading(false)
        }
    }

    async function deleteKey(){
        try{
            await customFetch('/users/me/api_key', {method:"DELETE"});
            setApiKey('');
            showToast("key deleted successfuly", "success");
        }
        catch{
            showToast("failed to delete key", "error")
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

            {
                isLoading 
                ? <Loading></Loading>
                : (   
                    <div
                    className="flex gap-3 items-center"
                    > 
                        <Button 
                            onClick={generateKey}
                        >
                            {error || apiKey === '' ? "generate Key" : <RefreshCcw></RefreshCcw>} 
                            
                        </Button>
                        <input
                            className={`${apiKey === '' ? 'hidden' : ''} border border-secondary/30 py-2 rounded-sm bg-secondary/25 text-center cursor-not-allowed`}
                            readOnly type="password" value={apiKey}
                        />
                        
                        <Clipboard
                            className={` ${apiKey === '' ? 'hidden' : ''} size-8  hover:cursor-copy`}
                            onClick={copyToClipboard}
                        ></Clipboard>
                        
                        <div className="flex-1"></div>
                        <button 

                            className={`${apiKey === '' ? 'hidden' : ''} flex items-center justify-center text-destructive/80 p-1 bg-muted/10 `}
                            onClick={deleteKey}    
                        >
                            <Trash className="size-8"></Trash>
                        </button>
                    </div>
                )
            }

        </div>
    )
}

export default PublicApi