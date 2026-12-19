import { useContext,createContext,useState, useEffect } from "react";
import api from "../api/axios"
import getApiErrorMessage from "../api/errorMessages";

const AuthContext = createContext(null)

export const AuthProvider=({children})=>{
    const[accessToken,setAccessToken] = useState(sessionStorage.getItem("accessToken"))
    const[user,setUser]=useState(null)
    const[authLoading,setAuthLoading]=useState(true)
    const[authError,setAuthError] = useState("")




    const login =async (username,password)=>{
        try{
            const response = await api.post("auth/login/",{
                username,password
            })
            const access = response.data.access
            const refresh = response.data.refresh
            setAccessToken(access)
            sessionStorage.setItem("refreshToken",refresh)
            sessionStorage.setItem("accessToken",access)
            const profileLoaded = await fetchUser()
            return profileLoaded
        }
        catch(error){
            console.error("login failed", error.response?.data || error.message);
            setAuthError(getApiErrorMessage(error))
            return false
        }
    }



    const logout=()=>{
        setAccessToken(null)
        sessionStorage.removeItem("accessToken")
        sessionStorage.removeItem("refreshToken")
        setUser(null)
    }


    const fetchUser=async()=>{
        try{
            const response = await api.get("auth/profile/")
            setUser(response.data)
            return true
        }catch(error){
            console.error("failed to fetchUser",error)
            sessionStorage.removeItem("accessToken")
            setAccessToken(null);
            setUser(null);
            return false
        }

    }
    useEffect(()=>{
        const restoreAuth=async()=>{
            if(accessToken){
                const success = await fetchUser();
                if(!success){
                    logout();
                }
        }
        setAuthLoading(false)
        };
        restoreAuth();
       
    },[])
    return( <AuthContext.Provider
        value={{
            accessToken,
            user,
            setUser,
            login,
            logout,
            fetchUser,
            authLoading,
            isAuthenticated:!!accessToken,
            authError,
            setAuthError,
        }}>
        {children}
        </AuthContext.Provider>)

    
}

export const useAuth=()=>{
    return useContext(AuthContext)
}




