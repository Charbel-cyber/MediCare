// pages/DoctorPacientes.js
import { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, query, where, getDocs } from "firebase/firestore";
import DoctorSidebar from "../components/DoctorSidebar";

function DoctorPacientes() {
    const [pacientes, setPacientes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPacientes();
    }, []);

    const fetchPacientes = async () => {
        try {
            const user = auth.currentUser;
            if (!user) return;

            // Obtener todas las citas del doctor
            const citasRef = collection(db, "appointments");
            const q = query(citasRef, where("doctorId", "==", user.uid));
            const querySnapshot = await getDocs(q);

            // Agrupar por paciente
            const pacientesMap = new Map();
            
            querySnapshot.forEach((doc) => {
                const cita = doc.data();
                const pacienteId = cita.pacienteId;
                
                if (!pacientesMap.has(pacienteId)) {
                    pacientesMap.set(pacienteId, {
                        id: pacienteId,
                        nombre: cita.pacienteNombre || "Paciente",
                        email: cita.pacienteEmail || "No disponible",
                        telefono: cita.pacienteTelefono || "No disponible",
                        ultimaVisita: cita.fecha,
                        totalCitas: 1,
                        citas: [cita]
                    });
                } else {
                    const paciente = pacientesMap.get(pacienteId);
                    paciente.totalCitas++;
                    if (cita.fecha > paciente.ultimaVisita) {
                        paciente.ultimaVisita = cita.fecha;
                    }
                    paciente.citas.push(cita);
                }
            });

            // Ordenar por última visita (más reciente primero)
            const pacientesArray = Array.from(pacientesMap.values());
            pacientesArray.sort((a, b) => b.ultimaVisita.localeCompare(a.ultimaVisita));
            
            setPacientes(pacientesArray);
        } catch (error) {
            console.error("Error al cargar pacientes:", error);
        } finally {
            setLoading(false);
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
                <DoctorSidebar />
                <div className="main-content">
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Cargando pacientes...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <DoctorSidebar />
            <div className="main-content">
                <h1 className="page-title">Mis Pacientes</h1>

                {pacientes.length === 0 ? (
                    <div style={{ 
                        background: 'white', 
                        padding: '3rem', 
                        borderRadius: '15px',
                        textAlign: 'center' 
                    }}>
                        <p style={{ color: '#666', fontSize: '1.1rem' }}>
                            No tienes pacientes registrados
                        </p>
                    </div>
                ) : (
                    <div style={{ background: 'white', borderRadius: '15px', padding: '2rem' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #e1e1e1' }}>
                                        <th style={{ textAlign: 'left', padding: '1rem' }}>Paciente</th>
                                        <th style={{ textAlign: 'left', padding: '1rem' }}>Email</th>
                                        <th style={{ textAlign: 'left', padding: '1rem' }}>Teléfono</th>
                                        <th style={{ textAlign: 'left', padding: '1rem' }}>Última Visita</th>
                                        <th style={{ textAlign: 'left', padding: '1rem' }}>Total Citas</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pacientes.map((paciente) => (
                                        <tr key={paciente.id} style={{ borderBottom: '1px solid #e1e1e1' }}>
                                            <td style={{ padding: '1rem', fontWeight: '500' }}>{paciente.nombre}</td>
                                            <td style={{ padding: '1rem', color: '#666' }}>{paciente.email}</td>
                                            <td style={{ padding: '1rem', color: '#666' }}>{paciente.telefono}</td>
                                            <td style={{ padding: '1rem', color: '#666' }}>
                                                {formatFecha(paciente.ultimaVisita)}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    background: '#667eea20',
                                                    color: '#667eea',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '15px',
                                                    fontWeight: '600'
                                                }}>
                                                    {paciente.totalCitas}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default DoctorPacientes;