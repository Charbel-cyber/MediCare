import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";

function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/");
        } catch (error) {
            console.error("Error al cerrar sesión:", error.message);
        }
    };

    const menuItems = [
        { path: "/mis-citas", label: "Mis Citas" },
        { path: "/horarios", label: "Horarios" },
        { path: "/nueva-cita", label: "Nueva Cita" }
    ];

    return (
        <div className="sidebar">
            <ul className="sidebar-menu">
                {menuItems.map((item) => (
                    <li key={item.path} className={location.pathname === item.path ? 'active' : ''}>
                        <Link to={item.path}>{item.label}</Link>
                    </li>
                ))}
                <li style={{ borderTop: '1px solid #e1e1e1', margin: '1rem 0' }}></li>
                <li>
                    <button 
                        onClick={handleLogout}
                        style={{
                            background: 'none',
                            border: 'none',
                            width: '100%',
                            textAlign: 'left',
                            padding: '1rem 2rem',
                            color: '#dc3545',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: '500'
                        }}
                    >
                        Cerrar Sesión
                    </button>
                </li>
            </ul>
        </div>
    );
}

export default Sidebar;