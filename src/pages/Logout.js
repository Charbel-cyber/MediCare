// components/Logout.js
import { useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function Logout() {
    const navigate = useNavigate();

    useEffect(() => {
        const handleLogout = async () => {
            try {
                const user = auth.currentUser;
                if (user) {
                    const userDocRef = doc(db, "users", user.uid);
                    await updateDoc(userDocRef, { isActive: false });
                }
                await signOut(auth);
                navigate("/login");
            } catch (error) {
                console.error("Error al cerrar sesión:", error.message);
            }
        };

        handleLogout();
    }, [navigate]);

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main-content">
                <p>Cerrando sesión...</p>
            </div>
        </div>
    );
}

export default Logout;