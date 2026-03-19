import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            const userDocRef = doc(db, "users", user.uid);
            await updateDoc(userDocRef, { isActive: true });
            
            navigate("/");
        } catch (error) {
            console.error("Error al iniciar sesión:", error.message);
            setError("Credenciales incorrectas. Intenta de nuevo.");
        }
    };

    return (
        <div className="form-container">
            <h2>Iniciar Sesión</h2>
            {error && <div style={{ color: '#dc3545', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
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
                ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
            </div>
        </div>
    );
}

export default Login;