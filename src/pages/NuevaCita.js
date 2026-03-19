// pages/NuevaCita.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import Sidebar from "../components/Sidebar";

function NuevaCita() {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        doctorId: "",
        doctorNombre: "",
        fecha: "",
        hora: "",
        motivo: ""
    });

    // Cargar lista de doctores disponibles
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const doctorsRef = collection(db, "doctors");
                const querySnapshot = await getDocs(doctorsRef);
                const doctorsList = [];
                querySnapshot.forEach((doc) => {
                    doctorsList.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
                setDoctors(doctorsList);
            } catch (error) {
                console.error("Error al cargar doctores:", error);
            }
        };

        fetchDoctors();
    }, []);

    const handleDoctorChange = (e) => {
        const selectedDoctorId = e.target.value;
        const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);
        setFormData({
            ...formData,
            doctorId: selectedDoctorId,
            doctorNombre: selectedDoctor ? selectedDoctor.nombre : ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const user = auth.currentUser;
            if (!user) {
                alert("Debes iniciar sesión");
                navigate("/login");
                return;
            }

            // Obtener datos del paciente
            const pacienteRef = collection(db, "users");
            const q = query(pacienteRef, where("email", "==", user.email));
            const querySnapshot = await getDocs(q);
            
            let pacienteData = {};
            querySnapshot.forEach((doc) => {
                pacienteData = { id: doc.id, ...doc.data() };
            });

            // Guardar la cita en Firestore
            const appointmentData = {
                doctorId: formData.doctorId,
                doctorNombre: formData.doctorNombre,
                pacienteId: user.uid,
                pacienteNombre: pacienteData.nombre || "Paciente",
                pacienteEmail: user.email,
                pacienteTelefono: pacienteData.telefono || "",
                fecha: formData.fecha,
                hora: formData.hora,
                motivo: formData.motivo || "Consulta general",
                estado: "Pendiente",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            await addDoc(collection(db, "appointments"), appointmentData);
            
            alert("✅ ¡Cita reservada exitosamente!");
            navigate("/mis-citas");
        } catch (error) {
            console.error("Error al reservar cita:", error);
            alert("Error al reservar la cita. Intenta de nuevo.");
        } finally {
            setLoading(false);
        }
    };

    // Generar fechas disponibles (próximos 30 días)
    const getFechasDisponibles = () => {
        const fechas = [];
        const hoy = new Date();
        for (let i = 1; i <= 30; i++) {
            const fecha = new Date(hoy);
            fecha.setDate(hoy.getDate() + i);
            // Solo días de semana (lunes a viernes)
            if (fecha.getDay() !== 0 && fecha.getDay() !== 6) {
                fechas.push(fecha.toISOString().split('T')[0]);
            }
        }
        return fechas;
    };

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main-content">
                <div className="appointment-form">
                    <div className="form-title">
                        <h2>Nueva Cita Médica</h2>
                        <p>Selecciona médico, fecha y hora</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Médico</label>
                            <select 
                                className="form-select"
                                value={formData.doctorId}
                                onChange={handleDoctorChange}
                                required
                            >
                                <option value="">Selecciona un médico</option>
                                {doctors.map((doctor) => (
                                    <option key={doctor.id} value={doctor.id}>
                                        {doctor.nombre} - {doctor.especialidad}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Fecha</label>
                            <select
                                className="form-select"
                                value={formData.fecha}
                                onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                                required
                            >
                                <option value="">Selecciona una fecha</option>
                                {getFechasDisponibles().map((fecha) => (
                                    <option key={fecha} value={fecha}>
                                        {new Date(fecha).toLocaleDateString('es-MX', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Hora</label>
                            <select
                                className="form-select"
                                value={formData.hora}
                                onChange={(e) => setFormData({...formData, hora: e.target.value})}
                                required
                            >
                                <option value="">Selecciona una hora</option>
                                <option value="08:00">08:00 am</option>
                                <option value="09:00">09:00 am</option>
                                <option value="10:00">10:00 am</option>
                                <option value="11:00">11:00 am</option>
                                <option value="12:00">12:00 pm</option>
                                <option value="13:00">01:00 pm</option>
                                <option value="14:00">02:00 pm</option>
                                <option value="15:00">03:00 pm</option>
                                <option value="16:00">04:00 pm</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Motivo de la consulta</label>
                            <textarea
                                className="form-group input"
                                rows="3"
                                value={formData.motivo}
                                onChange={(e) => setFormData({...formData, motivo: e.target.value})}
                                placeholder="Breve descripción del motivo de la consulta"
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn-submit"
                            disabled={loading}
                        >
                            {loading ? "Reservando..." : "Reservar Cita"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default NuevaCita;