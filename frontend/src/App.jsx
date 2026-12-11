import './App.css'

import Dashboard from './components/dashboard';
import Login from './components/Login'
import Register from './components/Register'
import { BrowserRouter,Routes,Route } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import ProtectedRoutes from './components/ProtectedRoutes';
import Tasks from './pages/Tasks';
import ProjectDetails from './pages/ProjectDetails';



function App() {

   return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoutes>
              <Dashboard />
            </ProtectedRoutes>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
        <Route path="/tasks"
        element={
          <ProtectedRoutes>
            <Tasks />
          </ProtectedRoutes>
          
        }
        />
        <Route path="/projects/:projectId"
          element={
            <ProtectedRoutes>
              <ProjectDetails />
            </ProtectedRoutes>
            
          }
        />
      </Routes>
    </BrowserRouter>
   )
 
}

export default App
