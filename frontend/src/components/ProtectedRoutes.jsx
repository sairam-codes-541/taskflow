import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoutes = ({children}) => {

    const{ IsAuthenticated } = useAuth()

    
    if(!IsAuthenticated){
        <Navigate to="/login" replace />
    }
    
        
    
  return children;
}

export default ProtectedRoutes