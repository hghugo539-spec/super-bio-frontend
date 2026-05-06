import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Shield, ArrowLeft, Tractor, User as UserIcon, AlertTriangle } from 'lucide-react';

const PantallaAdmin = ({ setVista }) => {
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = () => {
    axios.get('http://localhost:8080/api/usuarios')
      .then(res => setUsuarios(res.data))
      .catch(err => console.error("Error cargando usuarios:", err));
  };

  const eliminarUsuario = (id, nombre, rol) => {
    if (window.confirm(`⚠️ CUIDADO: ¿Estás seguro de que deseas eliminar permanentemente a ${nombre} (${rol}) del sistema?`)) {
      axios.delete(`http://localhost:8080/api/usuarios/${id}`)
        .then(() => {
          alert("Usuario eliminado correctamente.");
          cargarUsuarios(); // Recarga la tabla
        })
        .catch(err => {
          console.error("Error al eliminar:", err);
          alert("Error al eliminar. Si este productor tiene productos o tickets registrados, primero debes eliminarlos para que la Base de Datos te permita borrar al usuario.");
        });
    }
  };

  const clientes = usuarios.filter(u => u.rol !== 'PRODUCTOR');
  const productores = usuarios.filter(u => u.rol === 'PRODUCTOR');

  return (
    <div className="container py-5 text-start">
      <button 
        onClick={() => setVista('inicio')} 
        className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center"
      >
        <ArrowLeft size={18} className="me-1"/> Volver al Inicio
      </button>

      <div className="bg-dark p-4 rounded-4 shadow-sm text-white mb-5 d-flex align-items-center justify-content-between">
        <div>
          <h2 className="fw-bold mb-0 d-flex align-items-center">
            <Shield className="me-3 text-warning" size={32} /> Panel de Administrador
          </h2>
          <p className="mb-0 text-white-50 mt-1">Gestión y limpieza de la base de datos de Super Bio.</p>
        </div>
      </div>

      <div className="row">
        {/* TABLA DE PRODUCTORES */}
        <div className="col-lg-6 mb-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-success text-white p-3 border-0 rounded-top-4 d-flex align-items-center">
              <Tractor className="me-2" size={20} />
              <h5 className="mb-0 fw-bold">Cultivadores Registrados</h5>
              <span className="badge bg-white text-success ms-auto rounded-pill">{productores.length}</span>
            </div>
            <div className="card-body p-0 overflow-auto" style={{ maxHeight: '400px' }}>
              <ul className="list-group list-group-flush">
                {productores.length === 0 ? (
                  <div className="p-4 text-center text-muted small">No hay cultivadores.</div>
                ) : (
                  productores.map(prod => (
                    <li key={prod.idUsuario} className="list-group-item d-flex justify-content-between align-items-center p-3">
                      <div>
                        <strong className="d-block text-dark">{prod.nombre}</strong>
                        <small className="text-muted">{prod.correo}</small>
                      </div>
                      <button 
                        onClick={() => eliminarUsuario(prod.idUsuario, prod.nombre, 'Productor')} 
                        className="btn btn-sm btn-outline-danger border-0" title="Eliminar Cultivador"
                      >
                        <Trash2 size={18} />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* TABLA DE CLIENTES */}
        <div className="col-lg-6 mb-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-primary text-white p-3 border-0 rounded-top-4 d-flex align-items-center">
              <UserIcon className="me-2" size={20} />
              <h5 className="mb-0 fw-bold">Clientes Registrados</h5>
              <span className="badge bg-white text-primary ms-auto rounded-pill">{clientes.length}</span>
            </div>
            <div className="card-body p-0 overflow-auto" style={{ maxHeight: '400px' }}>
              <ul className="list-group list-group-flush">
                {clientes.length === 0 ? (
                  <div className="p-4 text-center text-muted small">No hay clientes.</div>
                ) : (
                  clientes.map(cli => (
                    <li key={cli.idUsuario} className="list-group-item d-flex justify-content-between align-items-center p-3">
                      <div>
                        <strong className="d-block text-dark">{cli.nombre}</strong>
                        <small className="text-muted">{cli.correo}</small>
                      </div>
                      <button 
                        onClick={() => eliminarUsuario(cli.idUsuario, cli.nombre, 'Cliente')} 
                        className="btn btn-sm btn-outline-danger border-0" title="Eliminar Cliente"
                      >
                        <Trash2 size={18} />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaAdmin;