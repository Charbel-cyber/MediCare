// components/ProtectedDoctorRoute.js
import { Navigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";

function ProtectedDoctorRoute({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDoctor, setIsDoctor] = useState(false);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            console.log("ProtectedDoctorRoute - Usuario actual:", currentUser?.email);
            setUser(currentUser);
            
            if (currentUser) {
                try {
                    // Verificar si es doctor en Firestore (colección "doctor")
                    const doctorDoc = await getDoc(doc(db, "doctor", currentUser.uid));
                    console.log("ProtectedDoctorRoute - ¿Es doctor?", doctorDoc.exists());
                    
                    if (doctorDoc.exists()) {
                        setIsDoctor(true);
                    } else {
                        setIsDoctor(false);
                    }
                } catch (error) {
                    console.error("Error verificando doctor:", error);
                    setIsDoctor(false);
                }
            } else {
                setIsDoctor(false);
            }
            
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, []);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>Cargando...</div>;
    }

    if (!user) {
        console.log("ProtectedDoctorRoute - No hay usuario, redirigiendo a /doctor/login");
        return <Navigate to="/doctor/login" />;
    }

    if (!isDoctor) {
        console.log("ProtectedDoctorRoute - No es doctor, redirigiendo a /doctor/login");
        return <Navigate to="/doctor/login" />;
    }

    console.log("ProtectedDoctorRoute - Acceso permitido");
    return children;
}

export default ProtectedDoctorRoute;