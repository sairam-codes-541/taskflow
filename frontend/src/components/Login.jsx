import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import {useNavigate ,Link} from "react-router-dom"

function login(){
    const[username,setUsername]=useState("")
    const[password,setPassword]=useState("")
    const[error,setError]=useState("")
    
    const{ login, authError, setAuthError } = useAuth()
    const navigate = useNavigate()

   

    const handleSubmit= async (event)=>{
        event.preventDefault()
         setError("");
         setAuthError("");
         setAuthError("");

        const success = await login(username,password)
        
        if(success){
            navigate("/dashboard")
        }
        else{
            setError("Invalid username or password")
        }
       
        

    }
    return(
        <div>
             <h1>Login to TaskFlow</h1>
            <form onSubmit={handleSubmit}>
                <div>
                <label>Username:</label>
                <input type="text"
                value={username}
                onChange={(event)=>setUsername(event.target.value)}
                required />
                </div>

                <div>
                <label>Password:</label>
                <input type="password"
                value={password}
                onChange={(event)=>setPassword(event.target.value)}
                placeholder="Enter Password" />
                </div>
                {error && <p style={{ color: "red" }}>{error}</p>}
                <br/>
                {authError && (
                    <p className="error-message" role="alert">
                        {authError}
                    </p>
                )}
                <button type="submit">Login</button>

                <p>Don't have an  account ? create here <Link to="/register">Register</Link> </p>
            </form>
        </div>
    )
}

export default login;