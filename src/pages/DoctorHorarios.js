// pages/DoctorHorarios.js
import { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import DoctorSidebar from "../components/DoctorSidebar";

function DoctorHorarios() {
    const [horarios, setHorarios] = useState([]);
    const [nuevoHorario, setNuevoHorario] = useState({
        dia: "",
        horaInicio: "",
        horaFin: ""
    });

    const dias = [
        "Lunes", "Martes", "Miércoles", "Jueves", 
        "Viernes", "Sábado", "Domingo"
    ];

    useEffect(() => {
        fetchHorarios();
    }, []);

    const fetchHorarios = async () => {
        const user = auth.currentUser;
        if (!user) return;

        const horariosRef = collection(db, "doctorSchedules");
        const q = query(horariosRef, where("doctorId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        
        const horariosData = [];
        querySnapshot.forEach((doc) => {
            horariosData.push({ id: doc.id, ...doc.data() });
        });
        
        // Ordenar por día
        const diasOrden = {
            'Lunes': 1, 'Martes': 2, 'Miércoles': 3, 'Jueves': 4,
            'Viernes': 5, 'Sábado': 6, 'Domingo': 7
        };
        
        horariosData.sort((a, b) => diasOrden[a.dia] - diasOrden[b.dia]);
        setHorarios(horariosData);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;
        
        try {
            await addDoc(collection(db, "doctorSchedules"), {
                doctorId: user.uid,
                ...nuevoHorario,
                createdAt: new Date().toISOString()
            });
            
            setNuevoHorario({ dia: "", horaInicio: "", horaFin: "" });
            fetchHorarios();
        } catch (error) {
            console.error("Error al agregar horario:", error);
        }
    };

    const eliminarHorario = async (id) => {
        try {
            await deleteDoc(doc(db, "doctorSchedules", id));
            fetchHorarios();
        } catch (error) {
            console.error("Error al eliminar horario:", error);
        }
    };

    return (
        <div className="dashboard">
            <DoctorSidebar />
            <div className="main-content">
                <h1 className="page-title">Horarios de Atención</h1>

                {/* Formulario para agregar horario */}
                <div className="appointment-form" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>+ Agregar Horario</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Día</label>
                            <select
                                className="form-select"
                                value={nuevoHorario.dia}
                                onChange={(e) => setNuevoHorario({...nuevoHorario, dia: e.target.value})}
                                required
                            >
                                <option value="">Seleccionar</option>
                                {dias.map(dia => (
                                    <option key={dia} value={dia}>{dia}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Hora Inicio</label>
                                <input
                                    type="time"
                                    className="form-group input"
                                    value={nuevoHorario.horaInicio}
                                    onChange={(e) => setNuevoHorario({...nuevoHorario, horaInicio: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Hora Fin</label>
                                <input
                                    type="time"
                                    className="form-group input"
                                    value={nuevoHorario.horaFin}
                                    onChange={(e) => setNuevoHorario({...nuevoHorario, horaFin: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-submit">Guardar</button>
                    </form>
                </div>

                {/* Tabla de horarios */}
                <div style={{ background: 'white', borderRadius: '15px', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Horarios Actuales</h3>
                    
                    {horarios.length === 0 ? (
                        <p style={{ color: '#666', textAlign: 'center' }}>
                            No hay horarios configurados
                        </p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #e1e1e1' }}>
                                    <th style={{ textAlign: 'left', padding: '1rem' }}>Día</th>
                                    <th style={{ textAlign: 'left', padding: '1rem' }}>Hora Inicio</th>
                                    <th style={{ textAlign: 'left', padding: '1rem' }}>Hora Fin</th>
                                    <th style={{ textAlign: 'left', padding: '1rem' }}>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {horarios.map((horario) => (
                                    <tr key={horario.id} style={{ borderBottom: '1px solid #e1e1e1' }}>
                                        <td style={{ padding: '1rem' }}>{horario.dia}</td>
                                        <td style={{ padding: '1rem' }}>{horario.horaInicio}</td>
                                        <td style={{ padding: '1rem' }}>{horario.horaFin}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <button
                                                onClick={() => eliminarHorario(horario.id)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    fontSize: '1.2rem',
                                                    cursor: 'pointer',
                                                    color: '#dc3545'
                                                }}
                                            >
                                                🗑️
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DoctorHorarios;