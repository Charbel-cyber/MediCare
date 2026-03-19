// Register.js (actualizado)
import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

function Register() {
    const [email, setEmail] = useState("");
    const [nombre, setNombre] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [telefono, setTelefono] = useState("");
    const [nss, setNSS] = useState("");
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert("Las contraseñas no coinciden");
            return;
        }
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await setDoc(doc(db, "users", userCredential.user.uid), {
                nombre: nombre,
                email: email,
                telefono: telefono,
                nss: nss,
                isActive: false
            });
            navigate("/login");
        } catch (error) {
            console.error("Error en el registro:", error.message);
        }
    };

    return (
        <div className="form-container">
            <h2>Crear Cuenta</h2>
            <h3>Regístrate en MediCare</h3>
            <form onSubmit={handleRegister}>
                <div className="form-group">
                    <input 
                        type="text" 
                        placeholder="Nombre Completo"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)} 
                        required 
                    />
                </div>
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
                <div className="form-group">
                    <input 
                        type="password" 
                        placeholder="Confirmar Contraseña"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)} 
                        required 
                    />
                </div>
                <div className="form-group">
                    <input 
                        type="tel" 
                        placeholder="Teléfono"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)} 
                        required 
                    />
                </div>
                <div className="form-group">
                    <input 
                        type="text" 
                        placeholder="Número Seguro Social"
                        value={nss}
                        onChange={(e) => setNSS(e.target.value)} 
                        required 
                    />
                </div>
                <button type="submit" className="btn-submit">Registrarme</button>
            </form>
            <div className="form-footer">
                ¿Ya tienes cuenta? <Link to="/login">Inicia Sesión</Link>
            </div>
        </div>
    );
}

export default Register;