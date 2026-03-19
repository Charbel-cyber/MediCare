// pages/DoctorPanel.js
import { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import DoctorSidebar from "../components/DoctorSidebar";

function DoctorPanel() {
    const [doctor, setDoctor] = useState(null);
    const [citasPendientes, setCitasPendientes] = useState([]);
    const [stats, setStats] = useState({
        pendientes: 0,
        cumplidas: 0,
        totalPacientes: 0
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDoctorData = async () => {
            try {
                const user = auth.currentUser;
                console.log("DoctorPanel - Usuario actual:", user?.email);
                
                if (!user) {
                    console.log("DoctorPanel - No hay usuario");
                    navigate("/doctor/login");
                    return;
                }

                // Verificar que es doctor
                const doctorDoc = await getDoc(doc(db, "doctor", user.uid));
                console.log("DoctorPanel - ¿Es doctor?", doctorDoc.exists());
                
                if (!doctorDoc.exists()) {
                    console.log("DoctorPanel - No es doctor");
                    navigate("/doctor/login");
                    return;
                }

                // Obtener datos del doctor
                setDoctor(doctorDoc.data());

                // Obtener citas del doctor
                const citasRef = collection(db, "appointments");
                
                // Obtener TODAS las citas pendientes (no solo las de hoy)
                const pendientesQuery = query(
                    citasRef,
                    where("doctorId", "==", user.uid),
                    where("estado", "==", "Pendiente")
                );
                const pendientesSnap = await getDocs(pendientesQuery);
                
                const citasData = [];
                pendientesSnap.forEach((doc) => {
                    citasData.push({ id: doc.id, ...doc.data() });
                });
                
                // Ordenar por fecha (más próximas primero)
                citasData.sort((a, b) => {
                    if (a.fecha === b.fecha) {
                        return a.hora.localeCompare(b.hora);
                    }
                    return a.fecha.localeCompare(b.fecha);
                });
                
                setCitasPendientes(citasData);

                // Estadísticas
                const cumplidasQuery = query(
                    citasRef, 
                    where("doctorId", "==", user.uid),
                    where("estado", "==", "Cumplida")
                );
                const cumplidasSnap = await getDocs(cumplidasQuery);

                const todasCitas = await getDocs(query(citasRef, where("doctorId", "==", user.uid)));
                const pacientesSet = new Set();
                todasCitas.forEach(doc => {
                    pacientesSet.add(doc.data().pacienteId);
                });

                setStats({
                    pendientes: pendientesSnap.size,
                    cumplidas: cumplidasSnap.size,
                    totalPacientes: pacientesSet.size
                });

            } catch (error) {
                console.error("Error al cargar datos:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctorData();
    }, [navigate]);

    const completarCita = async (citaId) => {
        try {
            await updateDoc(doc(db, "appointments", citaId), {
                estado: "Cumplida",
                updatedAt: new Date().toISOString()
            });
            
            // Recargar datos
            const user = auth.currentUser;
            if (user) {
                const citasRef = collection(db, "appointments");
                const pendientesQuery = query(
                    citasRef,
                    where("doctorId", "==", user.uid),
                    where("estado", "==", "Pendiente")
                );
                const pendientesSnap = await getDocs(pendientesQuery);
                
                const citasData = [];
                pendientesSnap.forEach((doc) => {
                    citasData.push({ id: doc.id, ...doc.data() });
                });
                
                citasData.sort((a, b) => {
                    if (a.fecha === b.fecha) {
                        return a.hora.localeCompare(b.hora);
                    }
                    return a.fecha.localeCompare(b.fecha);
                });
                
                setCitasPendientes(citasData);
                
                const cumplidasQuery = query(
                    citasRef, 
                    where("doctorId", "==", user.uid),
                    where("estado", "==", "Cumplida")
                );
                const cumplidasSnap = await getDocs(cumplidasQuery);
                
                setStats(prev => ({
                    ...prev,
                    pendientes: pendientesSnap.size,
                    cumplidas: cumplidasSnap.size
                }));
            }
        } catch (error) {
            console.error("Error al completar cita:", error);
        }
    };

    const formatFecha = (fecha) => {
        const opciones = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        const fechaObj = new Date(fecha + 'T12:00:00'); // Evitar problemas de zona horaria
        return fechaObj.toLocaleDateString('es-MX', opciones);
    };

    const esHoy = (fecha) => {
        const hoy = new Date().toISOString().split('T')[0];
        return fecha === hoy;
    };

    if (loading) {
        return (
            <div style={{ display: 'flex' }}>
                <DoctorSidebar />
                <div style={{ flex: 1, padding: '2rem', background: '#f5f5f5' }}>
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Cargando panel...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <DoctorSidebar />
            <div style={{ flex: 1, padding: '2rem', background: '#f5f5f5' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>
                    Panel Médico
                </h1>
                
                {doctor && (
                    <div style={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '1.5rem',
                        borderRadius: '15px',
                        marginBottom: '2rem'
                    }}>
                        <h2 style={{ color: 'white', marginBottom: '0.5rem', fontSize: '1.5rem' }}>
                            Bienvenido, {doctor.nombre}
                        </h2>
                        <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>{doctor.especialidad}</p>
                    </div>
                )}

                {/* Stats Cards */}
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ 
                        background: 'white', 
                        padding: '2rem', 
                        borderRadius: '15px',
                        textAlign: 'center',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📋</div>
                        <h3 style={{ fontSize: '2rem', color: '#667eea' }}>{stats.pendientes}</h3>
                        <p style={{ color: '#666' }}>Citas Pendientes</p>
                    </div>
                    <div style={{ 
                        background: 'white', 
                        padding: '2rem', 
                        borderRadius: '15px',
                        textAlign: 'center',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
                        <h3 style={{ fontSize: '2rem', color: '#28a745' }}>{stats.cumplidas}</h3>
                        <p style={{ color: '#666' }}>Citas Cumplidas</p>
                    </div>
                    <div style={{ 
                        background: 'white', 
                        padding: '2rem', 
                        borderRadius: '15px',
                        textAlign: 'center',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👥</div>
                        <h3 style={{ fontSize: '2rem', color: '#ffc107' }}>{stats.totalPacientes}</h3>
                        <p style={{ color: '#666' }}>Pacientes</p>
                    </div>
                </div>

                {/* Próximas Citas */}
                <div style={{ background: 'white', borderRadius: '15px', padding: '2rem', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Próximas Citas</h2>
                    
                    {citasPendientes.length === 0 ? (
                        <div style={{ 
                            textAlign: 'center', 
                            padding: '3rem',
                            background: '#f8f9fa',
                            borderRadius: '10px'
                        }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📅</div>
                            <h3 style={{ color: '#333', marginBottom: '0.5rem' }}>
                                No hay citas pendientes
                            </h3>
                            <p style={{ color: '#666' }}>
                                Cuando los pacientes agenden citas, aparecerán aquí
                            </p>
                        </div>
                    ) : (
                        citasPendientes.map(cita => (
                            <div key={cita.id} style={{
                                background: '#f8f9fa',
                                borderRadius: '10px',
                                padding: '1.5rem',
                                marginBottom: '1rem',
                                borderLeft: esHoy(cita.fecha) ? '4px solid #667eea' : 'none',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ margin: 0, color: '#333' }}>{cita.pacienteNombre}</h3>
                                        {esHoy(cita.fecha) && (
                                            <span style={{
                                                background: '#667eea',
                                                color: 'white',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '15px',
                                                fontSize: '0.8rem',
                                                fontWeight: '600'
                                            }}>
                                                HOY
                                            </span>
                                        )}
                                    </div>
                                    
                                    <span style={{
                                        background: '#fff3cd',
                                        color: '#856404',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '15px',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        display: 'inline-block',
                                        marginBottom: '0.5rem'
                                    }}>
                                        Pendiente
                                    </span>
                                    
                                    <div style={{ color: '#666', marginTop: '0.5rem' }}>
                                        {cita.motivo || 'Consulta general'}
                                    </div>
                                    
                                    <div style={{ 
                                        display: 'flex', 
                                        gap: '1.5rem', 
                                        marginTop: '0.5rem',
                                        color: '#666',
                                        fontSize: '0.9rem'
                                    }}>
                                        <span>📅 {formatFecha(cita.fecha)}</span>
                                        <span>🕐 {cita.hora}</span>
                                        <span>📞 {cita.pacienteTelefono || 'No disponible'}</span>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => completarCita(cita.id)}
                                    style={{
                                        background: '#28a745',
                                        color: 'white',
                                        border: 'none',
                                        padding: '0.75rem 1.5rem',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '500',
                                        transition: 'all 0.3s'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = '#218838'}
                                    onMouseOut={(e) => e.target.style.background = '#28a745'}
                                >
                                    Marcar como Cumplida
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Enlace rápido a todas las citas */}
                <button 
                    onClick={() => navigate("/doctor/citas")}
                    style={{
                        background: 'white',
                        padding: '1rem',
                        borderRadius: '10px',
                        marginTop: '1rem',
                        textAlign: 'center',
                        color: '#667eea',
                        fontWeight: '600',
                        border: '2px dashed #667eea',
                        width: '100%',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    📅 Ver todas las citas
                </button>
            </div>
        </div>
    );
}

export default DoctorPanel;