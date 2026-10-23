import { customFetch } from "@/lib/utils";
import { createContext, useContext, useEffect, useState } from "react";


export interface User {
    user_id: string,
    email: string,
    image_url: string | null,
    full_name: string,
    country: string | null,
    bio: string | null
    updated_at: string
    is_google_user: boolean
    need_otp: boolean
    otp_enabled: boolean

}

interface AuthContextType {
    user: User | null,
    loading: boolean,
    login: (email: string, password: string) => Promise<void>;
    google_login: (credential: string) => Promise<boolean>;
    register: (full_name: string, email: string, password: string) => Promise<void>;
    reload: () => Promise<void>
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)


export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState<boolean>(true)


    useEffect(() => {
        const handler = () => {
            console.log("AuthProvider heard 401! Setting user to null...");
            setUser(null);
        }
        window.addEventListener("auth:unauthorized", handler)
        return () => window.removeEventListener("auth:unauthorized", handler)
    }, [])

    const fetchCurrUser = async () => {
        try {
            const data = await customFetch("/users/me")
            setUser(data.data)   
            setUser(data.data)
            
            
        }
        catch (err) {
            console.log(err);
            setUser(null)
        }
        finally {
            setLoading(false)
        }
    }ser: CurrentUser,
    offset: int = 0,
    limit: Annotated[in

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCurrUser()
    }, [])



    const login = async (email: string, password: string) => {

        const form = new URLSearchParams()
        form.set("username", email)
        form.set("password", password)

        await customFetch("/auth/login", {
            method: 'POST', body: form, headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })


        await fetchCurrUser()
    }

    const reload = async () => {
        await fetchCurrUser()
    }

    const register = async (full_name: string, email: string, password: string) => {
        await customFetch("/users/register",
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name, email, password })
            }
        )
        await fetchCurrUser()
    }

    const google_login = async (credential: string) => {
        const r = await customFetch("/auth/google", {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ credential: credential })
        })

        console.log("log from ayoub ", r);
        

        await fetchCurrUser()
        return r?.data?.is_new_user || false;
    }

    const logout = async () => {
        await customFetch("/users/me/logout", { method: 'POST' })
        setUser(null)
        if (window.google) {
            window.google.accounts.id.disableAutoSelect();
        }

        localStorage.clear()
    }


    return <AuthContext.Provider
        value={{
            user,
            login,
            logout,
            reload,
            loading,
            register,
            google_login
        }}
    >
        {children}
    </AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error("use auth must be called inside of the provider")
    return ctx
}


