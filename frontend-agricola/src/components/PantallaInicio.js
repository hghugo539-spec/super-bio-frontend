import React from 'react';
import { Eye, Leaf } from 'lucide-react';
import imagenRegion from '../assets/imagen-region.png'; // Asegúrate de que la ruta a tu imagen sea correcta

const PantallaInicio = ({ setVista }) => (
  <div className="container text-center py-5 animate__animated animate__fadeIn">
    <div className="row align-items-center py-5">
      <div className="col-lg-6 text-start">
        <h1 className="display-4 fw-bold text-success mb-3">Conectando la Región, <br /> Directo a tu Mesa</h1>
        <p className="lead text-secondary mb-5">
          Una plataforma para los agricultores de la región de Teziutlán, Puebla. 
          Descubre y apoya a la agricultura regional, garantizando frescura y trato justo.
        </p>
        <div className="d-flex flex-wrap gap-3">
          <button onClick={() => setVista('catalogo')} className="btn btn-success btn-lg px-4 rounded-pill d-flex align-items-center shadow"><Eye className="me-2" /> Echa un vistazo</button>
          <button onClick={() => setVista('registro_cultivador')} className="btn btn-outline-success btn-lg px-4 rounded-pill shadow-sm fw-bold">Regístrate Cultivador</button>
          <button onClick={() => setVista('registro_cliente')} className="btn btn-outline-dark btn-lg px-4 rounded-pill shadow-sm fw-bold">Regístrate Cliente</button>
        </div>
      </div>
      <div className="col-lg-6 mt-5 mt-lg-0">
        <div className="rounded-5 overflow-hidden shadow-lg position-relative">
          <img src={imagenRegion} alt="Región" className="w-100 object-fit-cover" style={{ minHeight: '400px' }} />
          <div className="position-absolute bottom-0 start-0 p-4 w-100 text-start bg-success bg-opacity-75 text-white">
            <h2 className="fw-bold d-flex align-items-center"><Leaf size={28} className="me-2 text-warning" /> Cultivadores Locales</h2>
            <p className="mb-0">Únete a nuestra comunidad y vive una vida más saludable</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default PantallaInicio;