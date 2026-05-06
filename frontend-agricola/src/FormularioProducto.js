import React, { useState } from 'react';
import axios from 'axios';

function FormularioProducto() {
  const [producto, setProducto] = useState({
    nombre: '',
    descripcion: '',
    temporada: '',
    calidad: '',
    precioEstimado: '',
    stock: '',
    empaque: '',
    productor: { idUsuario: 1 } // Por ahora forzamos que sea Don Antonio (ID 1)
  });

  const handleChange = (e) => {
    setProducto({ ...producto, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:8080/api/productos', producto)
      .then(() => {
        alert("¡Producto registrado con éxito!");
        window.location.reload(); // Para que se vea en el catálogo
      })
      .catch(err => console.error(err));
  };

  return (
    <div className="card shadow-sm p-4 mb-5">
      <h3 className="text-success mb-4 text-center">Registrar Nueva Cosecha</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Nombre del Producto</label>
            <input name="nombre" className="form-control" placeholder="Ej. Limón Persa" onChange={handleChange} required />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Calidad</label>
            <select name="calidad" className="form-select" onChange={handleChange}>
              <option value="">Selecciona...</option>
              <option value="1ra">Primera (Exportación)</option>
              <option value="2da">Segunda</option>
              <option value="3ra">Tercera</option>
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Descripción</label>
          <textarea name="descripcion" className="form-control" rows="2" onChange={handleChange}></textarea>
        </div>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Precio por Empaque</label>
            <input name="precioEstimado" type="number" className="form-control" placeholder="0.00" onChange={handleChange} />
          </div>
          <div className="col-md-4 mb-3">
            <label className="form-label">Unidades en Stock</label>
            <input name="stock" type="number" className="form-control" placeholder="Ej. 50" onChange={handleChange} />
          </div>
          <div className="col-md-4 mb-3">
            <label className="form-label">Tipo de Empaque</label>
            <input name="empaque" className="form-control" placeholder="Ej. Reja / Bulto" onChange={handleChange} />
          </div>
        </div>
        <button type="submit" className="btn btn-success w-100 fw-bold py-2 mt-3">Subir al Catálogo</button>
      </form>
    </div>
  );
}

export default FormularioProducto;