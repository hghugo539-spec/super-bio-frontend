import React, { useState, useRef } from 'react';
import axios from 'axios';
import { ArrowLeft, UploadCloud, Leaf, DollarSign, Package, Hash, Calendar, ShieldCheck, Plus, Trash2 } from 'lucide-react';

const PantallaRegistroCosecha = ({ setVista, usuarioActual, cargarProductos }) => {
  const [fotoProducto, setFotoProducto] = useState(null);
  const fileInputRef = useRef(null);

  // --- LA MAGIA: Un arreglo (lista) de empaques en lugar de uno solo ---
  const [listaEmpaques, setListaEmpaques] = useState([
    { tipo: '', peso: '', precio: '', stock: '' }
  ]);

  const [datosBase, setDatosBase] = useState({
    nombre: '',
    descripcion: '',
    temporada: 'Primavera',
    fechaCorte: '',
    tiempoVidaDias: '',
    calidad: 'Primera',
    imagenUrl: '',
    productor: { idUsuario: usuarioActual.idUsuario }
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoProducto(URL.createObjectURL(file)); 
      const reader = new FileReader();
      reader.onloadend = () => setDatosBase({ ...datosBase, imagenUrl: reader.result });
      reader.readAsDataURL(file);
    }
  };

  // Funciones para manejar los múltiples empaques
  const agregarFilaEmpaque = () => {
    setListaEmpaques([...listaEmpaques, { tipo: '', peso: '', precio: '', stock: '' }]);
  };

  const eliminarFilaEmpaque = (indexABorrar) => {
    const nuevaLista = listaEmpaques.filter((_, index) => index !== indexABorrar);
    setListaEmpaques(nuevaLista);
  };

  const actualizarEmpaque = (index, campo, valor) => {
    const nuevaLista = [...listaEmpaques];
    nuevaLista[index][campo] = valor;
    setListaEmpaques(nuevaLista);
  };

  // Función para guardar TODOS los empaques
  const guardarMultiplesProductos = async (e) => {
    e.preventDefault();

    try {
      // Recorremos cada empaque que llenó el cultivador
      for (const empaque of listaEmpaques) {
        
        const empaqueFinal = `${empaque.tipo} de ${empaque.peso}`;
        
        // Armamos el objeto combinando los datos base con los datos de este empaque específico
        const payload = {
          ...datosBase,
          empaque: empaqueFinal,
          precioEstimado: parseFloat(empaque.precio),
          stock: parseInt(empaque.stock)
        };

        // Enviamos a Java
        await axios.post('http://localhost:8080/api/productos', payload);
      }

      alert("¡Tus cosechas se publicaron con éxito!");
      cargarProductos(); // Refrescamos el catálogo
      setVista('mi_panel'); // Lo regresamos a su panel

    } catch (err) {
      console.error("Error al registrar productos:", err);
      alert("Hubo un error al publicar. Verifica tu conexión.");
    }
  };

  return (
    <div className="container py-5 text-start">
      <button onClick={() => setVista('mi_panel')} className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver a Mi Panel
      </button>

      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-lg-5 bg-white">
            <h2 className="fw-bold text-success mb-1 d-flex align-items-center">
              <Leaf className="me-2"/> Publicar Nueva Cosecha
            </h2>
            <p className="text-muted mb-4">Ingresa la fruta/verdura y añade todas las formas en las que la vendes (Cajas, Bolsas, Rejas).</p>
            
            <form onSubmit={guardarMultiplesProductos}>
              
              {/* ÁREA DE FOTOGRAFÍA */}
              <div className="mb-5 text-center">
                <div 
                  className="bg-light border rounded-4 d-flex flex-column align-items-center justify-content-center mx-auto position-relative overflow-hidden shadow-sm" 
                  style={{ width: '100%', maxWidth: '300px', height: '200px', cursor: 'pointer' }}
                  onClick={() => fileInputRef.current.click()}
                >
                  {fotoProducto ? (
                    <img src={fotoProducto} className="w-100 h-100 object-fit-cover" alt="Producto" />
                  ) : (
                    <>
                      <UploadCloud size={40} className="text-success mb-2 opacity-50" />
                      <span className="text-secondary fw-bold">Toca para subir foto</span>
                    </>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="d-none" />
              </div>

              {/* 1. INFORMACIÓN BÁSICA */}
              <h5 className="fw-bold border-bottom pb-2 mb-3 text-secondary"><Leaf size={18} className="me-2"/> 1. Información General</h5>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Nombre del Producto</label>
                  <input type="text" className="form-control" placeholder="Ej. Limón Persa" onChange={(e)=>setDatosBase({...datosBase, nombre: e.target.value})} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Temporada</label>
                  <select className="form-select" onChange={(e)=>setDatosBase({...datosBase, temporada: e.target.value})}>
                    <option value="Primavera">Primavera</option>
                    <option value="Verano">Verano</option>
                    <option value="Otoño">Otoño</option>
                    <option value="Invierno">Invierno</option>
                    <option value="Todo el año">Todo el año</option>
                  </select>
                </div>
                <div className="col-12 mb-3">
                  <label className="form-label fw-bold">Descripción (Atrae a tus clientes)</label>
                  <textarea className="form-control" rows="2" placeholder="Ej. Limón recién cortado, ideal para exportación." onChange={(e)=>setDatosBase({...datosBase, descripcion: e.target.value})} required></textarea>
                </div>
              </div>

              {/* 2. DETALLES DE CORTE Y CALIDAD */}
              <h5 className="fw-bold border-bottom pb-2 mb-3 text-secondary mt-4"><Calendar size={18} className="me-2"/> 2. Detalles Técnicos</h5>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label fw-bold">Fecha de Corte</label>
                  <input type="date" className="form-control" onChange={(e)=>setDatosBase({...datosBase, fechaCorte: e.target.value})} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label fw-bold">Vida Útil (Días)</label>
                  <input type="number" className="form-control" placeholder="Ej. 15" onChange={(e)=>setDatosBase({...datosBase, tiempoVidaDias: e.target.value})} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label fw-bold d-flex align-items-center"><ShieldCheck size={16} className="me-1"/> Calidad</label>
                  <select className="form-select" onChange={(e)=>setDatosBase({...datosBase, calidad: e.target.value})}>
                    <option value="Premium">Premium</option>
                    <option value="Primera">Primera</option>
                    <option value="Segunda">Segunda</option>
                    <option value="Tercera / Jugo">Tercera / Para Jugo</option>
                  </select>
                </div>
              </div>

              {/* 3. MULTIPLES EMPAQUES (LA SOLUCIÓN A TU DILEMA) */}
              <div className="d-flex justify-content-between align-items-end mt-5 mb-3 border-bottom pb-2">
                <h5 className="fw-bold text-success mb-0"><Package size={18} className="me-2"/> 3. Presentaciones de Venta</h5>
                <button type="button" onClick={agregarFilaEmpaque} className="btn btn-sm btn-outline-success rounded-pill fw-bold d-flex align-items-center">
                  <Plus size={16} className="me-1"/> Agregar otro empaque
                </button>
              </div>

              {listaEmpaques.map((empaque, index) => (
                <div key={index} className="bg-success bg-opacity-10 p-4 rounded-4 border mb-3 position-relative">
                  
                  {/* Botón para eliminar fila (aparece solo si hay más de 1 empaque) */}
                  {listaEmpaques.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => eliminarFilaEmpaque(index)}
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 rounded-circle p-2 shadow-sm"
                      title="Eliminar esta presentación"
                    >
                      <Trash2 size={16}/>
                    </button>
                  )}

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold text-dark">Tipo de Empaque</label>
                      <input type="text" className="form-control" placeholder="Ej. Reja, Bolsa, Caja" value={empaque.tipo} onChange={(e) => actualizarEmpaque(index, 'tipo', e.target.value)} required />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold text-dark">Peso</label>
                      <input type="text" className="form-control" placeholder="Ej. 20 kg" value={empaque.peso} onChange={(e) => actualizarEmpaque(index, 'peso', e.target.value)} required />
                    </div>
                    <div className="col-md-6 mb-3 mb-md-0">
                      <label className="form-label fw-bold text-success d-flex align-items-center"><DollarSign size={16} className="me-1"/> Precio total del empaque</label>
                      <input type="number" step="0.01" className="form-control" placeholder="Ej. 450.00" value={empaque.precio} onChange={(e) => actualizarEmpaque(index, 'precio', e.target.value)} required />
                    </div>
                    <div className="col-md-6 mb-0">
                      <label className="form-label fw-bold text-dark d-flex align-items-center"><Hash size={16} className="me-1"/> Cantidad disponible (Stock)</label>
                      <input type="number" className="form-control" placeholder="Ej. 5" value={empaque.stock} onChange={(e) => actualizarEmpaque(index, 'stock', e.target.value)} required />
                    </div>
                  </div>
                </div>
              ))}

              <button type="submit" className="btn btn-success btn-lg w-100 rounded-pill fw-bold shadow mt-4">
                <UploadCloud className="me-2"/> Publicar todo en el Catálogo
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaRegistroCosecha;