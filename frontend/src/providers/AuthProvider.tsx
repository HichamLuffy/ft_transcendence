import { createContext, useState } from "react";

interface User {
    id: string,
    email: string,
    image_url: string | null,
    full_name: string,
    country: string | null
}

interface AuthContextType {
    user: User | null,
    loading: boolean,
    login: (email: string, password: string) => Promise<void>;
    register: (full_name: string, email: string, password: string) => Promise<void>;
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)


export function AuthProvider({children}: {children: React.ReactNode}){
    const [user, setUser] = useState<User|null>(null)
    const [loading, setLoading] = useState<boolean>(true)


    


}
