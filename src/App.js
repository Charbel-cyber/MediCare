import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import MisCitas from "./pages/MisCitas";
import Horarios from "./pages/Horarios";
import NuevaCita from "./pages/NuevaCita";
import Logout from "./pages/Logout";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import DoctorLogin from "./pages/DoctorLogin";  
import DoctorPanel from "./pages/DoctorPanel";
import DoctorHorarios from "./pages/DoctorHorarios";
import DoctorPacientes from "./pages/DoctorPacientes";
import DoctorCitas from "./pages/DoctorCitas";
import ProtectedDoctorRoute from "./components/ProtectedDoctorRoute";
import "./App.css";

function App() {
    return (
        <Router>
            <div className="App">
                <Navbar />
                <main className="main-wrapper">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/home" element={<Home />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        
                        <Route path="/mis-citas" element={
                            <ProtectedRoute>
                                <MisCitas />
                            </ProtectedRoute>
                        } />
                        <Route path="/horarios" element={
                            <ProtectedRoute>
                                <Horarios />
                            </ProtectedRoute>
                        } />
                        <Route path="/nueva-cita" element={
                            <ProtectedRoute>
                                <NuevaCita />
                            </ProtectedRoute>
                        } />
                        <Route path="/logout" element={
                            <ProtectedRoute>
                                <Logout />
                            </ProtectedRoute>
                        } />
                        <Route path="/doctor/login" element={<DoctorLogin />} />
                        <Route path="/doctor/panel" element={
                            <ProtectedDoctorRoute>
                                <DoctorPanel />
                            </ProtectedDoctorRoute>
                        } />
                        <Route path="/doctor/horarios" element={
                            <ProtectedDoctorRoute>
                                <DoctorHorarios />
                            </ProtectedDoctorRoute>
                        } />
                        <Route path="/doctor/pacientes" element={
                            <ProtectedDoctorRoute>
                                <DoctorPacientes />
                            </ProtectedDoctorRoute>
                        } />
                        <Route path="/doctor/citas" element={
                            <ProtectedDoctorRoute>
                                <DoctorCitas />
                            </ProtectedDoctorRoute>
                        } />
                    </Routes>
                </main>
                <Footer />
            </div>
        </Router>
    );
}

export default App;