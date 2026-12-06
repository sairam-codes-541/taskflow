import { useState } from "react";
import api from "../api/axios";
import { useNavigate,Link } from "react-router-dom";


function Register(){
    const[username,setUsername]=useState("")
    const[email,setEmail]=useState("")
    const[password,setPassword]=useState("")
    const[error,setError]=useState("")
    const[success,setSuccess]=useState("")

    const navigate = useNavigate();

    const handleRegister=async(e)=>{
        e.preventDefault();
        setSuccess("")
        setError("")
        try{
            await api.post("auth/register/",{
                username,email,password
            })
            setSuccess("registration successful")
            navigate("/login")
            
        }
        catch(err){
           const data = err.response?.data
           setError(data ?JSON.stringify(data):"Registration failed")
        }
    }

    return(
        <div>
            <h2>Registration Page </h2>
            <form onSubmit={handleRegister}>
                <div>
                <label>Username:</label>
                <input type="text"
                value={username}
                onChange={(event)=> setUsername(event.target.value)}
                required />
                </div>
                <div>
                <label>Email:</label>
                <input type="email"
                value={email}
                onChange={(event)=>setEmail(event.target.value)}
                required />
                </div>
                <div>
                <label>Password:</label>
                <input type="password"
                value={password}
                onChange={(event)=>setPassword(event.target.value)}
                required />
                </div>
                {error && <p style={{ color: "red" }}>{error}</p>}
                {success && <p style={{ color: "green" }}>{success}</p>}
                <br/>
                <button type="submit">Register</button>

                <p>Already have an account ?<Link to="/Login">Login</Link> </p>
            </form>
        </div>
    )

}

export default  Register;