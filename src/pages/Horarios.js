// components/Horarios.js
import { useState } from "react";
import Sidebar from "../components/Sidebar";

function Horarios() {
    const [filter, setFilter] = useState("todos");

    const doctors = [
        {
            id: 1,
            name: "Dr. María López",
            specialty: "Cardiología",
            schedule: [
                { days: "Lun - Mié - Vie", time: "08:00 - 13:00", available: true }
            ]
        },
        {
            id: 2,
            name: "Dr. Carlos Ruiz",
            specialty: "Medicina General",
            schedule: [
                { days: "Lun - Vie", time: "07:00 - 15:00", available: true }
            ]
        },
        {
            id: 3,
            name: "Dra. Ana Torres",
            specialty: "Dermatología",
            schedule: [
                { days: "Mar - Jue", time: "09:00 - 14:00", available: true }
            ]
        },
        {
            id: 4,
            name: "Dr. Pedro Gómez",
            specialty: "Traumatología",
            schedule: [
                { days: "Lun - Mié - Vie", time: "10:00 - 16:00", available: true }
            ]
        },
        {
            id: 5,
            name: "Dra. Laura Sánchez",
            specialty: "Pediatría",
            schedule: [
                { days: "Lun - Vie", time: "08:00 - 12:00", available: true }
            ]
        },
        {
            id: 6,
            name: "Dr. Roberto Díaz",
            specialty: "Neurología",
            schedule: [
                { days: "Mar - Jue - Sáb", time: "09:00 - 13:00", available: true }
            ]
        },
        // Doctores no disponibles
        {
            id: 7,
            name: "Dr. Sin Disponibilidad 1",
            specialty: "Disponibilidad",
            schedule: [
                { days: "No disponible", time: "No disponible", available: false }
            ]
        },
        {
            id: 8,
            name: "Dr. Sin Disponibilidad 2",
            specialty: "Disponibilidad",
            schedule: [
                { days: "No disponible", time: "No disponible", available: false }
            ]
        },
        {
            id: 9,
            name: "Dr. Sin Disponibilidad 3",
            specialty: "Disponibilidad",
            schedule: [
                { days: "No disponible", time: "No disponible", available: false }
            ]
        },
        {
            id: 10,
            name: "Dr. Sin Disponibilidad 4",
            specialty: "Disponibilidad",
            schedule: [
                { days: "No disponible", time: "No disponible", available: false }
            ]
        }
    ];

    const filteredDoctors = filter === "todos" 
        ? doctors 
        : filter === "disponibles" 
            ? doctors.filter(d => d.schedule[0].available)
            : doctors.filter(d => !d.schedule[0].available);

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main-content">
                <h1 className="page-title">Horarios Disponibles</h1>
                <p className="page-subtitle">Consulta los horarios de atención de nuestros médicos.</p>

                <div className="filter-section">
                    <div className="filter-title">Filtrar por disponibilidad:</div>
                    <div className="filter-options">
                        <div 
                            className={`filter-chip ${filter === 'todos' ? 'active' : ''}`}
                            onClick={() => setFilter('todos')}
                        >
                            Todos
                        </div>
                        <div 
                            className={`filter-chip ${filter === 'disponibles' ? 'active' : ''}`}
                            onClick={() => setFilter('disponibles')}
                        >
                            Disponibles
                        </div>
                        <div 
                            className={`filter-chip ${filter === 'nodisponibles' ? 'active' : ''}`}
                            onClick={() => setFilter('nodisponibles')}
                        >
                            No Disponibles
                        </div>
                    </div>
                </div>

                <div className="cards-grid">
                    {filteredDoctors.map((doctor) => (
                        <div key={doctor.id} className="doctor-card">
                            <h3>{doctor.name}</h3>
                            <div className="doctor-specialty">{doctor.specialty}</div>
                            {doctor.schedule.map((schedule, index) => (
                                <div key={index} className="schedule-info">
                                    <div className="schedule-days">{schedule.days}</div>
                                    <div className="schedule-time">{schedule.time}</div>
                                </div>
                            ))}
                            <span className={`status-badge ${doctor.schedule[0].available ? 'status-available' : 'status-unavailable'}`}>
                                {doctor.schedule[0].available ? 'Disponible' : 'No Disponible'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Horarios;