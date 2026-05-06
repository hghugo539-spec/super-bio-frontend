import React from 'react';
import { ArrowLeft, UserPlus } from 'lucide-react';

const PantallaRegistroCliente = ({ setVista, ejecutarRegistro, datosRegistro, setDatosRegistro }) => {
  
  // Función para asegurar que el rol sea CLIENTE y limpiar datos que no usa
  const prepararRegistro = (e) => {
    e.preventDefault();
    // Le forzamos el rol CLIENTE justo antes de enviar
    const clienteListo = {
      ...datosRegistro,
      rol: 'CLIENTE',
      alias: null, // El cliente no tiene rancho
      logo: null   // El cliente no tiene logo de rancho
    };
    ejecutarRegistro(clienteListo);
  };

  return (
    <div className="container py-5 text-start">
      <button onClick={() => setVista('inicio')} className="btn btn-link text-success mb-4 p-0 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver al inicio
      </button>
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-lg-5">
            <h2 className="fw-bold text-success mb-4 d-flex align-items-center">
              <UserPlus className="me-2"/> Crear cuenta
            </h2>
            <p className="text-muted mb-4">Regístrate para contactar a los agricultores y conseguir productos frescos.</p>
            
            <form onSubmit={prepararRegistro}>
              <div className="mb-3">
                <label className="form-label fw-bold">Nombre Completo</label>
                <input type="text" className="form-control" onChange={(e)=>setDatosRegistro({...datosRegistro, nombre: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold">Teléfono (WhatsApp)</label>
                <input type="tel" className="form-control" placeholder="Para que el agricultor te contacte" onChange={(e)=>setDatosRegistro({...datosRegistro, telefono: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold">Correo Electrónico</label>
                <input type="email" className="form-control" onChange={(e)=>setDatosRegistro({...datosRegistro, correo: e.target.value})} required />
              </div>
              <div className="mb-4">
                <label className="form-label fw-bold">Contraseña</label>
                <input type="password" className="form-control" onChange={(e)=>setDatosRegistro({...datosRegistro, password: e.target.value})} required />
              </div>
              <button type="submit" className="btn btn-success btn-lg w-100 rounded-pill fw-bold shadow">Registrarme como Cliente</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaRegistroCliente;