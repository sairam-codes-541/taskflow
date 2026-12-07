import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoutes = ({children}) => {

    const{ IsAuthenticated, authLoading } = useAuth()

    if(authLoading){
      return <p>Checking Authentication</p>
    }
    
    if(!IsAuthenticated){
        <Navigate to="/login" replace />
    }
    
        
    
  return children;
}

export default ProtectedRoutes