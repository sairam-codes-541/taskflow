import { useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import getApiErrorMessage from "../api/errorMessages";


function Register(){
    const[username,setUsername]=useState("")
    const[email,setEmail]=useState("")
    const[password,setPassword]=useState("")
    const[error,setError]=useState("")
    const[success,setSuccess]=useState("")
    const [isSubmitting, setIsSubmitting] = useState(false);


    

    const handleRegister=async(e)=>{
        e.preventDefault();
        setSuccess("")
        setError("")

        if(isSubmitting) return;


        setIsSubmitting(true)

        try{
            await api.post("auth/register/",{
                username: username.trim(),
                email: email.trim(),
                password
            })
            setUsername("");
            setEmail("");
            setPassword("");
            setSuccess("registration successful")
           
            
        }
        catch(err){
          console.error("Registration failed:", err.response?.data || err.message);

            setError(getApiErrorMessage(err)); 
        }
        finally{
            setIsSubmitting(false)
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
                onChange={(event)=> { setUsername(event.target.value);setError("")}}
                required
                disabled={isSubmitting} />
                
                </div>
                <div>
                <label>Email:</label>
                <input type="email"
                value={email}
                onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                }}
                required
                disabled={isSubmitting} />
                </div>
                <div>
                <label>Password:</label>
                <input type="password"
                value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                }}
                required
                minLength={8}
                disabled={isSubmitting} />
                </div>
                {error && (
                    <div className="error-message" role="alert">
                        {error.split(" | ").map((message, index) => (
                            <p key={index}>{message}</p>
                        ))}
                    </div>
                )}

                {success && (
                    <p className="success-message" role="status">
                        {success}
                    </p>
                )}
                <br />
                 <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Registering..." : "Register"}
                </button>


                <p>Already have an account ?<Link to="/Login">Login</Link> </p>
            </form>
        </div>
    )

}

export default  Register;