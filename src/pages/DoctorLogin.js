// pages/DoctorLogin.js
import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

function DoctorLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            // 1. Autenticar en Firebase Authentication
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Verificar que existe en colección doctors
            const doctorDoc = await getDoc(doc(db, "doctor", user.uid));
            
            if (!doctorDoc.exists()) {
                // Si no es doctor, cerrar sesión y mostrar error
                await auth.signOut();
                setError("Acceso denegado. Esta cuenta no tiene permisos de doctor.");
                return;
            }

            // 3. Login exitoso
            navigate("/doctor/panel");
            
        } catch (error) {
            console.error("Error:", error);
            if (error.code === 'auth/user-not-found') {
                setError("No existe una cuenta con este correo");
            } else if (error.code === 'auth/wrong-password') {
                setError("Contraseña incorrecta");
            } else if (error.code === 'auth/too-many-requests') {
                setError("Demasiados intentos. Intenta más tarde");
            } else {
                setError("Error al iniciar sesión");
            }
        }
    };

    return (
        <div className="form-container" style={{ maxWidth: '400px', marginTop: '3rem' }}>
            <h2>Portal Médico</h2>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>
                Accede a tu panel de doctor
            </p>
            
            {error && (
                <div style={{ 
                    color: '#dc3545', 
                    marginBottom: '1rem', 
                    textAlign: 'center',
                    padding: '0.75rem',
                    background: '#f8d7da',
                    borderRadius: '10px',
                    border: '1px solid #f5c6cb'
                }}>
                    ⚠️ {error}
                </div>
            )}
            
            <form onSubmit={handleLogin}>
                <div className="form-group">
                    <input 
                        type="email" 
                        placeholder="Correo Electrónico"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                    />
                </div>
                <div className="form-group">
                    <input 
                        type="password" 
                        placeholder="Contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                    />
                </div>
                <button type="submit" className="btn-submit">Ingresar</button>
            </form>
            
            <div className="form-footer">
                <Link to="/login">← Volver al inicio de pacientes</Link>
            </div>
        </div>
    );
}

export default DoctorLogin;