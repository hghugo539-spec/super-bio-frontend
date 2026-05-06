import React, { useState, useRef } from 'react';
import axios from 'axios';
import { PlusCircle, Leaf, Calendar, Package, Clock, Edit, MapPin, Trash2, X, Save, Camera, Plus, ClipboardList } from 'lucide-react';

// --- TARJETA DEL PRODUCTOR (DISEÑO HORIZONTAL PREMIUM) ---
const TarjetaProductoProductor = ({ grupo, setProductoEditando, eliminarProducto }) => {
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0);
  const prodActual = grupo.opciones[indiceSeleccionado];

  if (!prodActual) return null;

  return (
    <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white">
      <div className="row g-0">
        
        {/* LADO IZQUIERDO: IMAGEN GRANDE */}
        <div className="col-md-5 bg-white d-flex align-items-center justify-content-center p-4 border-end position-relative">
          {prodActual.imagenUrl ? (
            <img src={prodActual.imagenUrl} alt={prodActual.nombre} className="img-fluid object-fit-contain" style={{ maxHeight: '320px', width: '100%' }} />
          ) : (
            <Leaf size={100} className="text-success opacity-25" />
          )}
          <span className="position-absolute top-0 start-0 m-3 badge bg-success shadow-sm rounded-1">Calidad {prodActual.calidad}</span>
        </div>

        {/* LADO DERECHO: DETALLES Y EDICIÓN */}
        <div className="col-md-7">
          <div className="card-body p-4 p-lg-5 d-flex flex-column h-100">
            
            {/* Migas de pan */}
            <small className="text-muted mb-3 d-block fw-semibold text-uppercase" style={{ letterSpacing: '0.5px', fontSize: '0.75rem' }}>
              Mis Cosechas &gt; {prodActual.temporada || 'Temporada'} &gt; {prodActual.nombre}
            </small>
            
            <h2 className="fw-normal text-dark mb-2 text-uppercase" style={{ letterSpacing: '-0.5px' }}>
              {grupo.nombre}
            </h2>
            <p className="text-muted small mb-4 pe-lg-4" style={{ lineHeight: '1.6' }}>{prodActual.descripcion}</p>

            <div className="mb-4">
              <span className="fs-3 fw-bold text-dark" style={{ borderBottom: '2px solid #212529' }}>
                ${prodActual.precioEstimado}
              </span>
            </div>

            {/* Menú Desplegable de Empaque */}
            <div className="mb-4">
              <label className="small text-muted mb-2 d-block">Unidad / Empaque a gestionar</label>
              <select 
                className="form-select border-dark shadow-none w-auto pe-5 rounded-1" 
                value={indiceSeleccionado}
                onChange={(e) => setIndiceSeleccionado(Number(e.target.value))}
                style={{ cursor: 'pointer', maxWidth: '300px' }}
              >
                {grupo.opciones.map((op, idx) => (
                  <option key={idx} value={idx}>{op.empaque}</option>
                ))}
              </select>
            </div>

            {/* Botones de Acción (Editar / Eliminar) */}
            <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
              <button 
                onClick={() => setProductoEditando({ item: prodActual, grupoCompleto: grupo.opciones })} 
                className="btn btn-primary rounded-1 border-0 fw-bold px-4 d-flex align-items-center"
                style={{ height: '45px', letterSpacing: '1px', fontSize: '0.85rem' }}
              >
                <Edit size={18} className="me-2"/> GESTIONAR EMPAQUES
              </button>
              <button 
                onClick={() => eliminarProducto(prodActual.idProducto)} 
                className="btn btn-outline-danger rounded-1 fw-bold px-3 d-flex align-items-center"
                style={{ height: '45px' }}
                title="Eliminar esta presentación"
              >
                <Trash2 size={20}/>
              </button>
            </div>

            {/* Información extra al fondo */}
            <div className="mt-auto pt-4 border-top small text-muted d-flex gap-4 flex-wrap">
               <span className="d-flex align-items-center"><Calendar size={18} className="me-2 text-dark"/> Corte: {prodActual.fechaCorte}</span>
               <span className="d-flex align-items-center"><Clock size={18} className="me-2 text-dark"/> Vida útil: {prodActual.tiempoVidaDias} días</span>
               <span className="d-flex align-items-center fw-bold text-dark"><Package size={18} className="me-2 text-success"/> Tienes: {prodActual.stock} en Stock</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL (PANEL) ---
const PantallaMiPanel = ({ usuarioActual, productos, setVista, cargarProductos }) => {
  const misProductos = productos.filter(p => p.productor?.idUsuario === usuarioActual?.idUsuario);
  
  const [edicion, setEdicion] = useState(null);
  const editFileInputRef = useRef(null); 

  const productosAgrupados = Object.values(
    misProductos.reduce((acumulador, producto) => {
      const claveUnica = producto.nombre.toLowerCase().trim();
      if (!acumulador[claveUnica]) {
        acumulador[claveUnica] = { nombre: producto.nombre, opciones: [] };
      }
      acumulador[claveUnica].opciones.push(producto);
      return acumulador;
    }, {})
  );

  const eliminarProducto = (idProducto) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar este empaque? Ya no aparecerá en el catálogo.")) {
      axios.delete(`http://localhost:8080/api/productos/${idProducto}`)
        .then(() => {
          alert("Empaque eliminado correctamente.");
          setEdicion(null); 
          cargarProductos(); 
        })
        .catch(err => {
          console.error("Error al eliminar:", err);
          alert("Hubo un error al eliminar el producto.");
        });
    }
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEdicion({ ...edicion, item: { ...edicion.item, imagenUrl: reader.result } });
      };
      reader.readAsDataURL(file);
    }
  };

  const guardarEdicion = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:8080/api/productos/${edicion.item.idProducto}`, edicion.item)
      .then(() => {
        alert("¡Datos actualizados con éxito!");
        setEdicion(null); 
        cargarProductos(); 
      })
      .catch(err => {
        console.error("Error al editar:", err);
        alert("Hubo un error al guardar los cambios.");
      });
  };

  const cambiarSeleccionModal = (index) => {
    setEdicion({ ...edicion, item: edicion.grupoCompleto[index] });
  };

  return (
    <div className="container py-5 text-start position-relative">
      
      {/* FICHA DEL RANCHO */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <div className="row align-items-center">
          <div className="col-md-2 text-center mb-3 mb-md-0">
            <img 
              src={usuarioActual?.logo || `https://ui-avatars.com/api/?name=${usuarioActual?.nombre}&background=198754&color=fff&bold=true`} 
              alt="Logo" 
              className="rounded-circle border shadow-sm" 
              style={{ width: '100px', height: '100px', objectFit: 'cover' }} 
            />
          </div>
          <div className="col-md-6">
            <h2 className="fw-bold text-dark mb-1">{usuarioActual?.alias || 'Mi Rancho'}</h2>
            <p className="text-muted mb-2 d-flex align-items-center">
              <MapPin size={18} className="me-2 text-success flex-shrink-0"/> 
              {usuarioActual?.direccion || 'Dirección no registrada'}
            </p>
            <p className="small text-secondary mb-0 d-flex align-items-center">
              <Clock size={16} className="me-2 text-success flex-shrink-0"/> 
              {usuarioActual?.horariosAtencion || 'Horarios no definidos'}
            </p>
          </div>
          <div className="col-md-4 text-md-end mt-3 mt-md-0">
            <div className="d-flex flex-column gap-2">
              <button onClick={() => setVista('editar_perfil')} className="btn btn-outline-success rounded-pill px-4 fw-bold d-flex align-items-center justify-content-center">
                <Edit size={18} className="me-2"/> Editar Info del Rancho
              </button>
              <button onClick={() => setVista('registro_cosecha')} className="btn btn-success rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center justify-content-center">
                <PlusCircle size={20} className="me-2"/> Publicar Nueva Cosecha
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- NUEVA SECCIÓN DE PEDIDOS VISIBLE PARA EL PRODUCTOR --- */}
      <div className="bg-warning bg-opacity-10 border border-warning border-opacity-50 p-4 rounded-4 shadow-sm mb-5 d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h5 className="fw-bold text-dark mb-1 d-flex align-items-center">
            <ClipboardList className="text-warning me-2" size={24}/> Tienes Pedidos en Coordinación
          </h5>
          <p className="text-muted small mb-0">Revisa tus tickets para acordar la entrega con tus clientes.</p>
        </div>
        <button onClick={() => setVista('mis_pedidos')} className="btn btn-warning fw-bold px-4 rounded-pill shadow-sm d-flex align-items-center">
          Ir a Mis Pedidos <Package className="ms-2" size={18}/>
        </button>
      </div>
      
      <h4 className="fw-bold mb-4">Mis Productos Publicados</h4>
      
      {productosAgrupados.length === 0 ? (
        <div className="alert alert-light border text-center p-5 rounded-4 shadow-sm">
          <Leaf size={40} className="text-success mb-3 opacity-50" />
          <h5 className="fw-bold text-dark">Aún no tienes productos</h5>
          <p className="text-muted">Ve a "Publicar Nueva Cosecha" para empezar a vender.</p>
        </div>
      ) : (
        <div className="row">
          {productosAgrupados.map((grupo, index) => (
            <div className="col-12 mb-4" key={index}>
              <TarjetaProductoProductor 
                grupo={grupo} 
                setProductoEditando={setEdicion} 
                eliminarProducto={eliminarProducto} 
              />
            </div>
          ))}
        </div>
      )}

      {/* --- VENTANA FLOTANTE (MODAL) DE GESTIÓN DE EMPAQUES --- */}
      {edicion && (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center" style={{ zIndex: 1050 }}>
          <div className="bg-white p-4 p-md-5 rounded-4 shadow-lg overflow-auto" style={{ width: '90%', maxWidth: '550px', maxHeight: '90vh' }}>
            
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold text-success mb-0 d-flex align-items-center">
                <Package className="me-2"/> Gestionar Empaques
              </h4>
              <button onClick={() => setEdicion(null)} className="btn btn-light rounded-circle p-2"><X size={20}/></button>
            </div>

            {/* LISTA DESPLEGABLE INTERNA Y BOTÓN "+" */}
            <div className="mb-4 p-3 bg-light rounded-3 border">
              <label className="small fw-bold text-secondary mb-2 d-block text-uppercase">Cambiar entre mis empaques</label>
              <div className="d-flex gap-2">
                <select 
                  className="form-select border-dark fw-bold" 
                  value={edicion.grupoCompleto.findIndex(x => x.idProducto === edicion.item.idProducto)}
                  onChange={(e) => cambiarSeleccionModal(e.target.value)}
                >
                  {edicion.grupoCompleto.map((op, idx) => (
                    <option key={idx} value={idx}>{op.empaque}</option>
                  ))}
                </select>
                <button 
                  type="button"
                  onClick={() => setVista('registro_cosecha')}
                  className="btn btn-success d-flex align-items-center justify-content-center px-3"
                  title="Añadir nuevo empaque para esta cosecha"
                >
                  <Plus size={20}/>
                </button>
              </div>
            </div>

            <form onSubmit={guardarEdicion}>
              <div className="mb-4 text-center">
                <div 
                  className="bg-light border rounded-4 d-flex align-items-center justify-content-center mx-auto position-relative overflow-hidden mb-2" 
                  style={{ width: '100%', maxWidth: '180px', height: '120px', cursor: 'pointer' }}
                  onClick={() => editFileInputRef.current.click()}
                >
                  {edicion.item.imagenUrl ? <img src={edicion.item.imagenUrl} className="w-100 h-100 object-fit-cover" alt="Producto" /> : <Camera size={30} className="text-success opacity-50" />}
                </div>
                <input type="file" ref={editFileInputRef} onChange={handleEditImageChange} accept="image/*" className="d-none" />
                <button type="button" onClick={() => editFileInputRef.current.click()} className="btn btn-sm btn-outline-success rounded-pill fw-bold">
                   Cambiar Foto
                </button>
              </div>

              <div className="row mb-3">
                <div className="col-sm-6 mb-3 mb-sm-0">
                  <label className="form-label fw-bold small text-muted text-uppercase">Cosecha</label>
                  <input type="text" className="form-control bg-light fw-bold" value={edicion.item.nombre} disabled />
                </div>
                <div className="col-sm-6">
                  <label className="form-label fw-bold small text-muted text-uppercase">Nombre Empaque</label>
                  <input 
                    type="text" 
                    className="form-control fw-bold border-success text-success" 
                    value={edicion.item.empaque} 
                    onChange={(e) => setEdicion({ ...edicion, item: { ...edicion.item, empaque: e.target.value } })} 
                  />
                </div>
              </div>
              
              <div className="row">
                <div className="col-6 mb-3">
                  <label className="form-label fw-bold small text-muted text-uppercase">Precio ($)</label>
                  <input 
                    type="number" step="0.01" className="form-control fw-bold" 
                    value={edicion.item.precioEstimado} 
                    onChange={(e) => setEdicion({ ...edicion, item: { ...edicion.item, precioEstimado: e.target.value } })} 
                  />
                </div>
                <div className="col-6 mb-3">
                  <label className="form-label fw-bold small text-muted text-uppercase">Stock Disponible</label>
                  <input 
                    type="number" className="form-control fw-bold" 
                    value={edicion.item.stock} 
                    onChange={(e) => setEdicion({ ...edicion, item: { ...edicion.item, stock: e.target.value } })} 
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-bold small text-muted text-uppercase">Descripción General</label>
                <textarea 
                  className="form-control" rows="2" 
                  value={edicion.item.descripcion} 
                  onChange={(e) => setEdicion({ ...edicion, item: { ...edicion.item, descripcion: e.target.value } })} 
                  required 
                ></textarea>
              </div>

              <div className="d-flex gap-3 mt-4">
                <button 
                  type="button" 
                  onClick={() => eliminarProducto(edicion.item.idProducto)} 
                  className="btn btn-outline-danger rounded-1 fw-bold px-4"
                  title="Eliminar esta presentación permanentemente"
                >
                  <Trash2 size={20}/>
                </button>
                <button type="submit" className="btn btn-success flex-grow-1 rounded-1 fw-bold shadow-sm py-2">
                  <Save size={18} className="me-2"/> GUARDAR CAMBIOS
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default PantallaMiPanel;