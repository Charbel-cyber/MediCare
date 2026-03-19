// pages/DoctorCitas.js
import { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import DoctorSidebar from "../components/DoctorSidebar";

function DoctorCitas() {
    const [citas, setCitas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("todas"); // "todas", "pendientes", "cumplidas"

    useEffect(() => {
        fetchCitas();
    }, []);

    const fetchCitas = async () => {
        try {
            const user = auth.currentUser;
            if (!user) return;

            const citasRef = collection(db, "appointments");
            const q = query(citasRef, where("doctorId", "==", user.uid));
            const querySnapshot = await getDocs(q);
            
            const citasData = [];
            querySnapshot.forEach((doc) => {
                citasData.push({ id: doc.id, ...doc.data() });
            });

            // Ordenar por fecha (más recientes primero) y luego por hora
            citasData.sort((a, b) => {
                if (a.fecha === b.fecha) {
                    return a.hora.localeCompare(b.hora);
                }
                return b.fecha.localeCompare(a.fecha); // Más recientes primero
            });
            
            setCitas(citasData);
        } catch (error) {
            console.error("Error al cargar citas:", error);
        } finally {
            setLoading(false);
        }
    };

    const cambiarEstadoCita = async (citaId, nuevoEstado) => {
        try {
            await updateDoc(doc(db, "appointments", citaId), {
                estado: nuevoEstado,
                updatedAt: new Date().toISOString()
            });
            fetchCitas(); // Recargar la lista
        } catch (error) {
            console.error("Error al actualizar cita:", error);
        }
    };

    const formatFecha = (fecha) => {
        const opciones = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(fecha).toLocaleDateString('es-MX', opciones);
    };

    const getStatusClass = (estado) => {
        switch(estado) {
            case 'Pendiente': return 'status-pending';
            case 'Cumplida': return 'status-completed';
            case 'Cancelada': return 'status-cancelled';
            default: return '';
        }
    };

    const citasFiltradas = citas.filter(cita => {
        if (filter === "todas") return true;
        if (filter === "pendientes") return cita.estado === "Pendiente";
        if (filter === "cumplidas") return cita.estado === "Cumplida";
        return true;
    });

    if (loading) {
        return (
            <div className="dashboard">
                <DoctorSidebar />
                <div className="main-content">
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Cargando citas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <DoctorSidebar />
            <div className="main-content">
                <h1 className="page-title">Gestión de Citas</h1>

                {/* Filtros */}
                <div className="filter-section">
                    <div className="filter-options">
                        <button 
                            className={`filter-chip ${filter === 'todas' ? 'active' : ''}`}
                            onClick={() => setFilter('todas')}
                        >
                            Todas las citas
                        </button>
                        <button 
                            className={`filter-chip ${filter === 'pendientes' ? 'active' : ''}`}
                            onClick={() => setFilter('pendientes')}
                        >
                            Pendientes
                        </button>
                        <button 
                            className={`filter-chip ${filter === 'cumplidas' ? 'active' : ''}`}
                            onClick={() => setFilter('cumplidas')}
                        >
                            Cumplidas
                        </button>
                    </div>
                </div>

                {/* Lista de citas */}
                <div style={{ background: 'white', borderRadius: '15px', padding: '2rem' }}>
                    {citasFiltradas.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📅</div>
                            <h3 style={{ color: '#333', marginBottom: '0.5rem' }}>
                                No hay citas {filter !== 'todas' ? filter : ''}
                            </h3>
                            <p style={{ color: '#666' }}>
                                {filter === 'pendientes' 
                                    ? 'No tienes citas pendientes en este momento'
                                    : filter === 'cumplidas'
                                    ? 'No hay citas cumplidas aún'
                                    : 'No hay citas registradas'}
                            </p>
                        </div>
                    ) : (
                        citasFiltradas.map(cita => (
                            <div key={cita.id} className="appointment-card">
                                <div className="appointment-info">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                        <h4 style={{ margin: 0 }}>{cita.pacienteNombre}</h4>
                                        <span className={`appointment-status ${getStatusClass(cita.estado)}`}>
                                            {cita.estado}
                                        </span>
                                    </div>
                                    
                                    <div style={{ color: '#666', marginTop: '0.5rem' }}>
                                        {cita.motivo || 'Consulta general'}
                                    </div>
                                    
                                    <div className="appointment-details">
                                        <span>📅 {formatFecha(cita.fecha)}</span>
                                        <span>🕐 {cita.hora}</span>
                                        <span>📞 {cita.pacienteTelefono || 'No disponible'}</span>
                                        <span>📧 {cita.pacienteEmail || 'No disponible'}</span>
                                    </div>
                                </div>
                                
                                <div className="appointment-actions">
                                    {cita.estado === 'Pendiente' && (
                                        <>
                                            <button 
                                                className="btn-small btn-small-success"
                                                onClick={() => cambiarEstadoCita(cita.id, 'Cumplida')}
                                            >
                                                Marcar Cumplida
                                            </button>
                                            <button 
                                                className="btn-small btn-small-danger"
                                                onClick={() => cambiarEstadoCita(cita.id, 'Cancelada')}
                                            >
                                                Cancelar
                                            </button>
                                        </>
                                    )}
                                    {cita.estado === 'Cumplida' && (
                                        <span style={{ color: '#28a745', fontWeight: '500' }}>
                                            ✓ Cita completada
                                        </span>
                                    )}
                                    {cita.estado === 'Cancelada' && (
                                        <span style={{ color: '#dc3545', fontWeight: '500' }}>
                                            ✗ Cita cancelada
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Resumen */}
                <div style={{ 
                    marginTop: '2rem',
                    padding: '1rem',
                    background: '#f8f9fa',
                    borderRadius: '10px',
                    display: 'flex',
                    justifyContent: 'space-around',
                    textAlign: 'center'
                }}>
                    <div>
                        <strong style={{ fontSize: '1.2rem', color: '#667eea' }}>
                            {citas.filter(c => c.estado === 'Pendiente').length}
                        </strong>
                        <p style={{ color: '#666' }}>Pendientes</p>
                    </div>
                    <div>
                        <strong style={{ fontSize: '1.2rem', color: '#28a745' }}>
                            {citas.filter(c => c.estado === 'Cumplida').length}
                        </strong>
                        <p style={{ color: '#666' }}>Cumplidas</p>
                    </div>
                    <div>
                        <strong style={{ fontSize: '1.2rem', color: '#dc3545' }}>
                            {citas.filter(c => c.estado === 'Cancelada').length}
                        </strong>
                        <p style={{ color: '#666' }}>Canceladas</p>
                    </div>
                    <div>
                        <strong style={{ fontSize: '1.2rem', color: '#ffc107' }}>
                            {citas.length}
                        </strong>
                        <p style={{ color: '#666' }}>Total</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DoctorCitas;