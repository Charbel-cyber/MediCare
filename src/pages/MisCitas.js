// pages/MisCitas.js
import { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import Sidebar from "../components/Sidebar";

function MisCitas() {
    const [citas, setCitas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMisCitas();
    }, []);

    const fetchMisCitas = async () => {
        try {
            const user = auth.currentUser;
            if (!user) return;

            const citasRef = collection(db, "appointments");
            const q = query(citasRef, where("pacienteId", "==", user.uid));
            const querySnapshot = await getDocs(q);
            
            const citasData = [];
            querySnapshot.forEach((doc) => {
                citasData.push({ id: doc.id, ...doc.data() });
            });

            // Ordenar por fecha (más recientes primero)
            citasData.sort((a, b) => b.fecha.localeCompare(a.fecha));
            setCitas(citasData);
        } catch (error) {
            console.error("Error al cargar citas:", error);
        } finally {
            setLoading(false);
        }
    };

    const cancelarCita = async (id) => {
        if (window.confirm("¿Estás seguro de cancelar esta cita?")) {
            try {
                const citaRef = doc(db, "appointments", id);
                await updateDoc(citaRef, {
                    estado: "Cancelada",
                    updatedAt: new Date().toISOString()
                });
                fetchMisCitas(); // Recargar la lista
                alert("✅ Cita cancelada exitosamente");
            } catch (error) {
                console.error("Error al cancelar cita:", error);
                alert("Error al cancelar la cita");
            }
        }
    };

    const getStatusClass = (estado) => {
        switch(estado) {
            case 'Pendiente': return 'status-pending';
            case 'Cumplida': return 'status-completed';
            case 'Cancelada': return 'status-cancelled';
            default: return '';
        }
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-MX', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main-content">
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Cargando citas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main-content">
                <h1 className="page-title">Mis Citas</h1>

                {citas.length === 0 ? (
                    <div style={{ 
                        background: 'white', 
                        padding: '3rem', 
                        borderRadius: '15px',
                        textAlign: 'center' 
                    }}>
                        <p style={{ color: '#666', fontSize: '1.1rem' }}>
                            No tienes citas agendadas
                        </p>
                        <button 
                            onClick={() => window.location.href = '/nueva-cita'}
                            className="btn-submit"
                            style={{ width: 'auto', marginTop: '1rem' }}
                        >
                            Agendar primera cita
                        </button>
                    </div>
                ) : (
                    citas.map((cita) => (
                        <div key={cita.id} className="appointment-card">
                            <div className="appointment-info">
                                <h4>{cita.doctorNombre}</h4>
                                <span className={`appointment-status ${getStatusClass(cita.estado)}`}>
                                    {cita.estado}
                                </span>
                                <div className="doctor-specialty">
                                    {cita.especialidad || "Consulta general"}
                                </div>
                                <div className="appointment-details">
                                    <span>📅 {formatFecha(cita.fecha)}</span>
                                    <span>🕐 {cita.hora}</span>
                                </div>
                                {cita.motivo && (
                                    <div style={{ 
                                        marginTop: '0.5rem', 
                                        padding: '0.5rem',
                                        background: '#f8f9fa',
                                        borderRadius: '5px',
                                        fontSize: '0.9rem',
                                        color: '#666'
                                    }}>
                                        <strong>Motivo:</strong> {cita.motivo}
                                    </div>
                                )}
                            </div>
                            <div className="appointment-actions">
                                {cita.estado === 'Pendiente' && (
                                    <button 
                                        className="btn-small btn-small-danger"
                                        onClick={() => cancelarCita(cita.id)}
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default MisCitas;