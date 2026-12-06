import { useContext,createContext,useState } from "react";
import api from "../api/axios"

const AuthContext = createContext(null)

export const AuthProvider=({children})=>{
    const[accessToken,setAccessToken] = useState(null)
    const[user,setUser]=useState(null)

    const login =async (username,password)=>{
        try{
            const response = await api.post("auth/login/",{
                username,password
            })
            setAccessToken(response.data.access)
            return true
        }
        catch(error){
            console.error("login failed", error)
            return false
        }
    }
    const logout=()=>{
        setAccessToken(null)
        setUser(null)
    }
    return( <AuthContext.Provider
        value={{
            accessToken,
            user,
            setUser,
            login,
            logout,
            isAuthenticated:!!accessToken,
        }}>
        {children}
        </AuthContext.Provider>)

    
}

export const useAuth=()=>{
    return useContext(AuthContext)
}