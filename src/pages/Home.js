import { Link } from "react-router-dom";

function Home() {
    const cardContainerStyle = {
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        marginBottom: '40px',
        maxWidth: '1000px',
        margin: '0 auto 40px auto'
    };

    const blueImageBoxStyle = {
        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
        height: '250px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '5rem',
        color: 'white'
    };

    const contentAreaStyle = {
        padding: '40px',
        textAlign: 'left'
    };

    const gridCardStyle = {
        backgroundColor: '#ffffff',
        borderRadius: '15px',
        padding: '20px',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
    };

    return (
        <div className="home-page" style={{ backgroundColor: '#7c3aed', minHeight: '100vh', padding: '20px' }}>
            
            {/* Se eliminó la barra blanca interna de aquí para usar el Navbar superior */}

            <div className="home-content" style={{ marginTop: '20px' }}>
                
                {/* 1. SECCIÓN HERO (CUADRO ARRIBA, TEXTO ABAJO) */}
                <div style={cardContainerStyle}>
                    <div style={blueImageBoxStyle}>🏥</div>
                    <div style={contentAreaStyle}>
                        <h1 style={{ fontWeight: '800', fontSize: '2.5rem', marginBottom: '1rem', color: '#1f2937' }}>
                            Tu salud, <span style={{ color: '#06b6d4' }}>nuestra prioridad</span>
                        </h1>
                        <p style={{ fontSize: '1.2rem', color: '#4b5563', marginBottom: '2rem' }}>
                            Reserva citas médicas de forma rápida, segura y sencilla. Gestiona tus consultas desde cualquier lugar.
                        </p>
                        <Link to="/register" style={{ textDecoration: 'none', color: '#7c3aed', fontWeight: '600' }}>
                            Crear Cuenta Gratis
                        </Link>
                    </div>
                </div>

                {/* 2. SECCIÓN SERVICIOS (ID: servicios) */}
                <div id="servicios" style={{ scrollMarginTop: '100px' }}>
                    <div style={cardContainerStyle}>
                        <div style={{ padding: '40px', textAlign: 'center' }}>
                            <h2 style={{ fontWeight: '700', color: '#1f2937' }}>Todo lo que necesitas</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
                                <div style={gridCardStyle}>
                                    <div style={{fontSize: '2rem'}}>📅</div>
                                    <h3>Reserva Fácil</h3>
                                    <p>Agenda tu cita en segundos.</p>
                                </div>
                                <div style={gridCardStyle}>
                                    <div style={{fontSize: '2rem'}}>⏰</div>
                                    <h3>Horarios</h3>
                                    <p>Consulta disponibilidad real.</p>
                                </div>
                                <div style={gridCardStyle}>
                                    <div style={{fontSize: '2rem'}}>🔒</div>
                                    <h3>Seguro</h3>
                                    <p>Tus datos están protegidos.</p>
                                </div>
                                <div style={gridCardStyle}>
                                    <div style={{fontSize: '2rem'}}>📋</div>
                                    <h3>Gestión</h3>
                                    <p>Administra todo en un lugar.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. SECCIÓN CÓMO FUNCIONA (ID: como-funciona) */}
                <div id="como-funciona" style={{ scrollMarginTop: '100px' }}>
                    <div style={cardContainerStyle}>
                        <div style={{ padding: '40px', textAlign: 'center' }}>
                            <h2 style={{ fontWeight: '700', color: '#1f2937', marginBottom: '30px' }}>¿Cómo funciona?</h2>
                            <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px' }}>
                                <div>
                                    <div style={{ color: '#6366f1', fontWeight: '800', fontSize: '1.5rem' }}>01</div>
                                    <h3>Regístrate</h3>
                                </div>
                                <div>
                                    <div style={{ color: '#6366f1', fontWeight: '800', fontSize: '1.5rem' }}>02</div>
                                    <h3>Elige Horario</h3>
                                </div>
                                <div>
                                    <div style={{ color: '#6366f1', fontWeight: '800', fontSize: '1.5rem' }}>03</div>
                                    <h3>Reserva</h3>
                                </div>
                            </div>
                            
                            <div style={{ marginTop: '40px', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', padding: '30px', borderRadius: '15px', color: 'white' }}>
                                <h3>Empieza a cuidar tu salud hoy</h3>
                                <Link to="/register" style={{ display: 'inline-block', marginTop: '15px', backgroundColor: 'white', color: '#6366f1', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700' }}>
                                    Registrarme Ahora
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;