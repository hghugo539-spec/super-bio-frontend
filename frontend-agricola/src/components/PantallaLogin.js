import React from 'react';
import { ArrowLeft } from 'lucide-react';

const PantallaLogin = ({ credenciales, setCredenciales, ejecutarLogin, setVista }) => {
  return (
    <div className="container py-5 text-start">
      
      {/* BOTÓN DE REGRESAR */}
      <button onClick={() => setVista('inicio')} className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver al inicio
      </button>

      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-lg-5 bg-white">
            <h2 className="fw-bold text-success mb-4 text-center">Entrar</h2>
            
            <form onSubmit={ejecutarLogin}>
              <div className="mb-3">
                <label className="form-label fw-bold">Correo</label>
                <input 
                  type="email" 
                  className="form-control bg-light" 
                  value={credenciales.correo} 
                  onChange={(e) => setCredenciales({...credenciales, correo: e.target.value})} 
                  placeholder="Ej. prueba@gmail.com"
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-bold">Contraseña</label>
                <input 
                  type="password" 
                  className="form-control bg-light" 
                  value={credenciales.password} 
                  onChange={(e) => setCredenciales({...credenciales, password: e.target.value})} 
                  placeholder="••••••••"
                  required 
                />
              </div>
              <button type="submit" className="btn btn-success btn-lg w-100 rounded-pill fw-bold shadow">
                Iniciar Sesión
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaLogin;