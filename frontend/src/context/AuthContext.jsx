import { useContext,createContext,useState } from "react";
import api from "../api/axios"

const AuthContext = createContext(null)

export const AuthProvider=({children})=>{
    const[accessToken,setAccessToken] = useState(sessionStorage.getItem("accessToken"))
    const[user,setUser]=useState(null)

    const login =async (username,password)=>{
        try{
            const response = await api.post("auth/login/",{
                username,password
            })
            const access = response.data.access
            setAccessToken(access)
            sessionStorage.setItem("accessToken",access)
            return true
        }
        catch(error){
            console.error("login failed", error.response?.data || error.message);
            return false
        }
    }
    const logout=()=>{
        setAccessToken(null)
        sessionStorage.removeItem("accessToken")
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




