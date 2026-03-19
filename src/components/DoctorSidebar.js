// components/DoctorSidebar.js
import { Link, useLocation } from "react-router-dom";

function DoctorSidebar() {
    const location = useLocation();
    
    const menuItems = [
        { path: "/doctor/panel", label: "Panel", icon: "📊" },
        { path: "/doctor/citas", label: "Citas", icon: "📅" }, // ← NUEVO
        { path: "/doctor/horarios", label: "Horarios", icon: "⏰" },
        { path: "/doctor/pacientes", label: "Pacientes", icon: "👥" }
    ];

    return (
        <div className="sidebar">
            <div style={{ padding: '2rem 1.5rem' }}>
                <h2 style={{ color: '#667eea', margin: 0 }}>MediCita</h2>
                <p style={{ color: '#999', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    Panel Médico
                </p>
            </div>
            
            <ul className="sidebar-menu">
                {menuItems.map((item) => (
                    <li key={item.path} className={location.pathname === item.path ? 'active' : ''}>
                        <Link to={item.path}>
                            <span style={{ marginRight: '0.5rem' }}>{item.icon}</span>
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default DoctorSidebar;