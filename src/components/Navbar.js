// components/Navbar.js
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

function Navbar() {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null); // 'patient', 'doctor', o null
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            console.log("Navbar - Usuario actual:", currentUser?.email);
            setUser(currentUser);
            
            if (currentUser) {
                // Verificar si es doctor
                try {
                    const doctorDoc = await getDoc(doc(db, "doctor", currentUser.uid));
                    if (doctorDoc.exists()) {
                        console.log("Navbar - Es doctor");
                        setUserRole('doctor');
                    } else {
                        // Verificar si es paciente
                        const patientDoc = await getDoc(doc(db, "users", currentUser.uid));
                        if (patientDoc.exists()) {
                            console.log("Navbar - Es paciente");
                            setUserRole('patient');
                        } else {
                            console.log("Navbar - Rol no identificado");
                            setUserRole(null);
                        }
                    }
                } catch (error) {
                    console.error("Error verificando rol:", error);
                    setUserRole(null);
                }
            } else {
                setUserRole(null);
            }
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/");
        } catch (error) {
            console.error("Error al cerrar sesión:", error.message);
        }
    };

    const scrollToSection = (id) => {
        if (window.location.pathname !== "/") {
            navigate("/");
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) element.scrollIntoView({ behavior: "smooth" });
            }, 100);
        } else {
            const element = document.getElementById(id);
            if (element) element.scrollIntoView({ behavior: "smooth" });
        }
    };

    if (loading) {
        return (
            <nav className="navbar" style={{ 
                position: 'sticky', 
                top: 0, 
                zIndex: 1000, 
                backgroundColor: 'white', 
                padding: '1rem 2rem', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
            }}>
                <Link to="/" className="logo" style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: '#7c3aed', 
                    textDecoration: 'none' 
                }}>
                    MediCita
                </Link>
                <div className="nav-links" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <span>Cargando...</span>
                </div>
            </nav>
        );
    }

    return (
        <nav className="navbar" style={{ 
            position: 'sticky', 
            top: 0, 
            zIndex: 1000, 
            backgroundColor: 'white', 
            padding: '1rem 2rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
        }}>
            <Link to="/" className="logo" style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#7c3aed', 
                textDecoration: 'none' 
            }}>
                MediCita
            </Link>
            
            <div className="nav-links" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                {/* Botones de navegación interna */}
                <button onClick={() => scrollToSection('servicios')} style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#4b5563', 
                    fontWeight: '600', 
                    cursor: 'pointer', 
                    fontSize: '1rem' 
                }}>
                    Servicios
                </button>
                <button onClick={() => scrollToSection('como-funciona')} style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#4b5563', 
                    fontWeight: '600', 
                    cursor: 'pointer', 
                    fontSize: '1rem' 
                }}>
                    Cómo funciona
                </button>
                
                {user ? (
                    // Usuario autenticado
                    <>
                        {userRole === 'doctor' ? (
                            // MENÚ PARA DOCTORES
                            <>
                                <Link to="/doctor/panel" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Panel
                                </Link>
                                <Link to="/doctor/horarios" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Horarios
                                </Link>
                                <Link to="/doctor/pacientes" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Pacientes
                                </Link>
                            </>
                        ) : userRole === 'patient' ? (
                            // MENÚ PARA PACIENTES - ¡AQUÍ ESTÁN LAS CITAS!
                            <>
                                <Link to="/mis-citas" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Mis Citas
                                </Link>
                                <Link to="/horarios" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Horarios
                                </Link>
                                <Link to="/nueva-cita" style={{ 
                                    textDecoration: 'none', 
                                    color: '#4b5563', 
                                    fontWeight: '600' 
                                }}>
                                    Nueva Cita
                                </Link>
                            </>
                        ) : (
                            // Usuario autenticado pero sin rol definido
                            <span style={{ color: '#999' }}>Rol no identificado</span>
                        )}
                        
                        {/* Botón de logout común para todos */}
                        <button 
                            onClick={handleLogout} 
                            style={{ 
                                background: 'none', 
                                border: '2px solid #dc3545', 
                                color: '#dc3545', 
                                cursor: 'pointer', 
                                padding: '0.5rem 1.5rem', 
                                borderRadius: '25px', 
                                fontSize: '1rem', 
                                fontWeight: '500' 
                            }}
                        >
                            Cerrar Sesión
                        </button>
                    </>
                ) : (
                    // Usuario NO autenticado
                    <>
                        <Link to="/login" style={{ 
                            textDecoration: 'none', 
                            color: '#4b5563', 
                            fontWeight: '600' 
                        }}>
                            Iniciar Sesión
                        </Link>
                        <Link to="/doctor/login" style={{ 
                            textDecoration: 'none', 
                            color: '#4b5563', 
                            fontWeight: '600', 
                            border: '2px solid #7c3aed', 
                            padding: '0.5rem 1.5rem', 
                            borderRadius: '25px' 
                        }}>
                            Soy Doctor
                        </Link>
                        <Link to="/register" style={{ 
                            textDecoration: 'none', 
                            backgroundColor: '#7c3aed', 
                            color: 'white', 
                            padding: '0.6rem 1.5rem', 
                            borderRadius: '25px' 
                        }}>
                            Registrarse
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;