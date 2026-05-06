import React, { useState } from 'react';
import { ArrowLeft, Users, Leaf, MapPin, Calendar, Clock, Package, XCircle, Navigation, Search, X } from 'lucide-react';

// --- TARJETA DE PRODUCTO HORIZONTAL (TIPO E-COMMERCE PREMIUM) ---
const TarjetaProducto = ({ grupo, agregarAlCarrito }) => {
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const prodActual = grupo.opciones[indiceSeleccionado];

  const handleAgregar = () => {
    for (let i = 0; i < cantidad; i++) {
      agregarAlCarrito(prodActual);
    }
    setCantidad(1); 
  };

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

        {/* LADO DERECHO: DETALLES Y COMPRA */}
        <div className="col-md-7">
          <div className="card-body p-4 p-lg-5 d-flex flex-column h-100">
            
            {/* Migas de pan (Breadcrumbs) */}
            <small className="text-muted mb-3 d-block fw-semibold text-uppercase" style={{ letterSpacing: '0.5px', fontSize: '0.75rem' }}>
              Catálogo &gt; {prodActual.temporada || 'Temporada'} &gt; {prodActual.nombre}
            </small>
            
            {/* Título Principal */}
            <h2 className="fw-normal text-dark mb-2 text-uppercase" style={{ letterSpacing: '-0.5px' }}>
              {grupo.nombre}
            </h2>
            <p className="text-muted small mb-4 pe-lg-4" style={{ lineHeight: '1.6' }}>{prodActual.descripcion}</p>

            {/* Precio */}
            <div className="mb-4">
              <span className="fs-3 fw-bold text-dark" style={{ borderBottom: '2px solid #212529' }}>
                ${prodActual.precioEstimado}
              </span>
            </div>

            {/* Menú Desplegable de Empaque */}
            <div className="mb-4">
              <label className="small text-muted mb-2 d-block">Unidad / Empaque</label>
              <select 
                className="form-select border-dark shadow-none w-auto pe-5 rounded-1" 
                value={indiceSeleccionado}
                onChange={(e) => {
                  setIndiceSeleccionado(Number(e.target.value));
                  setCantidad(1); 
                }}
                style={{ cursor: 'pointer', maxWidth: '300px' }}
              >
                {grupo.opciones.map((op, idx) => (
                  <option key={idx} value={idx}>{op.empaque}</option>
                ))}
              </select>
            </div>

            {/* Selector de Cantidad y Botón de Añadir */}
            <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
              <div className="d-flex align-items-center border border-secondary rounded-1 bg-white" style={{ height: '45px', minWidth: '120px' }}>
                <button 
                  onClick={() => setCantidad(prev => Math.max(1, prev - 1))}
                  className="btn btn-light border-0 rounded-0 bg-transparent text-dark h-100 fs-5 d-flex align-items-center justify-content-center"
                  style={{ width: '40px' }}
                >
                  -
                </button>
                <span className="fw-bold text-dark text-center h-100 d-flex align-items-center justify-content-center" style={{ flexGrow: 1 }}>
                  {cantidad}
                </span>
                <button 
                  onClick={() => setCantidad(prev => Math.min(prodActual.stock, prev + 1))}
                  className="btn btn-light border-0 rounded-0 bg-transparent text-dark h-100 fs-5 d-flex align-items-center justify-content-center"
                  style={{ width: '40px' }}
                >
                  +
                </button>
              </div>

              <button 
                onClick={handleAgregar} 
                className="btn text-white fw-bold px-4 rounded-1 border-0"
                style={{ backgroundColor: '#828282', height: '45px', letterSpacing: '1px', fontSize: '0.85rem' }}
              >
                AÑADIR AL CARRITO
              </button>
            </div>

            {/* AQUÍ ESTÁ LA INFORMACIÓN EXTRA (Con la fecha de corte agregada) */}
            <div className="mt-auto pt-4 border-top small text-muted d-flex gap-4 flex-wrap">
               <span className="d-flex align-items-center"><MapPin size={18} className="me-2 text-dark"/> {prodActual.productor?.alias || 'Rancho Local'}</span>
               <span className="d-flex align-items-center"><Calendar size={18} className="me-2 text-dark"/> Corte: {prodActual.fechaCorte}</span>
               <span className="d-flex align-items-center"><Clock size={18} className="me-2 text-dark"/> Vida útil: {prodActual.tiempoVidaDias} días</span>
               <span className="d-flex align-items-center"><Package size={18} className="me-2 text-dark"/> Disponibles: {prodActual.stock}</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL DEL CATÁLOGO ---
const PantallaCatalogo = ({ setVista, productos, listaCultivadores, agregarAlCarrito }) => {
  const [cultivadorSeleccionado, setCultivadorSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const cultivadoresFiltrados = listaCultivadores.filter(c => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    return (
      c.nombre.toLowerCase().includes(termino) || 
      (c.alias && c.alias.toLowerCase().includes(termino))
    );
  });

  let productosFiltrados = productos;

  if (cultivadorSeleccionado) {
    productosFiltrados = productosFiltrados.filter(p => p.productor?.idUsuario === cultivadorSeleccionado);
  }

  if (busqueda.trim() !== '') {
    const termino = busqueda.toLowerCase();
    productosFiltrados = productosFiltrados.filter(p => 
      p.nombre.toLowerCase().includes(termino) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(termino)) ||
      (p.productor?.nombre && p.productor.nombre.toLowerCase().includes(termino)) ||
      (p.productor?.alias && p.productor.alias.toLowerCase().includes(termino))
    );
  }

  const productosAgrupados = Object.values(
    productosFiltrados.reduce((acumulador, producto) => {
      const claveUnica = `${producto.productor?.idUsuario}-${producto.nombre.toLowerCase().trim()}`;
      if (!acumulador[claveUnica]) {
        acumulador[claveUnica] = { nombre: producto.nombre, opciones: [] };
      }
      acumulador[claveUnica].opciones.push(producto);
      return acumulador;
    }, {})
  );

  const infoCultivador = listaCultivadores.find(c => c.idUsuario === cultivadorSeleccionado);

  return (
    <div className="container py-5 text-start">
      <button onClick={() => setVista('inicio')} className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver al inicio
      </button>

      <div className="row justify-content-center mb-5">
        <div className="col-lg-8">
          <div className="input-group input-group-lg shadow-sm rounded-pill overflow-hidden border bg-white">
            <span className="input-group-text bg-transparent border-0 text-success pe-2 ps-4">
              <Search size={22} />
            </span>
            <input 
              type="text" 
              className="form-control border-0 shadow-none bg-transparent" 
              placeholder="Busca por producto, rancho o productor..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button 
                onClick={() => setBusqueda('')} 
                className="btn bg-transparent border-0 text-secondary pe-4"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold d-flex align-items-center text-dark mb-0">
            <Users className="me-2 text-success" /> Cultivadores de la Región
          </h3>
          
          {cultivadorSeleccionado && (
            <button onClick={() => setCultivadorSeleccionado(null)} className="btn btn-sm btn-outline-danger d-flex align-items-center rounded-pill fw-bold">
              <XCircle size={16} className="me-1" /> Ver todos los productos
            </button>
          )}
        </div>

        <div className="row flex-nowrap overflow-auto pb-3" style={{ scrollbarWidth: 'thin' }}>
          {cultivadoresFiltrados.length === 0 ? <p className="text-muted ms-3">No se encontraron cultivadores con esa búsqueda.</p> : null}
          {cultivadoresFiltrados.map(c => (
            <div className="col-10 col-md-4 mb-2" key={c.idUsuario}>
              <div 
                onClick={() => setCultivadorSeleccionado(c.idUsuario)}
                className={`card shadow-sm rounded-4 p-3 d-flex flex-row align-items-center bg-white h-100 ${cultivadorSeleccionado === c.idUsuario ? 'border-success border-2' : 'border-0'}`}
                style={{ cursor: 'pointer', transition: '0.2s', minWidth: '250px' }}
              >
                <img 
                  src={c.logo ? c.logo : `https://ui-avatars.com/api/?name=${c.nombre}&background=198754&color=fff&bold=true`} 
                  alt={c.nombre} 
                  className="rounded-circle me-3 shadow-sm border" 
                  style={{ width: '60px', height: '60px', objectFit: 'cover' }} 
                />
                <div>
                  <h6 className="fw-bold mb-0 text-dark text-truncate" style={{maxWidth: '130px'}}>{c.nombre}</h6>
                  <small className="text-success fw-bold text-truncate d-block" style={{maxWidth: '130px'}}>{c.alias || "Rancho Local"}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {infoCultivador && (
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden mb-5 animate__animated animate__fadeIn">
          <div className="row g-0">
            <div className="col-md-5 p-4 bg-white d-flex flex-column justify-content-center">
              <h4 className="fw-bold text-success mb-4">Información de Entrega</h4>
              
              <div className="mb-4">
                <label className="small text-uppercase fw-bold text-secondary mb-1 d-block">Dirección Exacta</label>
                <p className="fw-bold d-flex align-items-start mb-0">
                  <MapPin size={20} className="me-2 text-success flex-shrink-0"/> 
                  {infoCultivador.direccion || 'Dirección no registrada'}
                </p>
              </div>
              
              <div className="mb-4">
                <label className="small text-uppercase fw-bold text-secondary mb-1 d-block">Días y Horarios</label>
                <p className="fw-bold d-flex align-items-start mb-0">
                  <Clock size={20} className="me-2 text-success flex-shrink-0"/> 
                  {infoCultivador.horariosAtencion || 'Horario por acordar'}
                </p>
              </div>

              {infoCultivador.latitud && infoCultivador.longitud && (
                <a 
                  href={`https://www.google.com/maps?q=${infoCultivador.latitud},${infoCultivador.longitud}`} 
                  target="_blank" rel="noreferrer"
                  className="btn btn-success btn-lg w-100 rounded-pill fw-bold d-flex align-items-center justify-content-center mt-3"
                >
                  <Navigation size={20} className="me-2"/> Cómo llegar
                </a>
              )}
            </div>
            
            <div className="col-md-7">
              {infoCultivador.latitud && infoCultivador.longitud ? (
                <iframe 
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  style={{ minHeight: '350px', border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${infoCultivador.latitud},${infoCultivador.longitud}&hl=es&z=15&output=embed`}
                  title="Mapa Punto de Entrega"
                ></iframe>
              ) : (
                <div className="h-100 bg-light d-flex align-items-center justify-content-center border-start" style={{ minHeight: '350px' }}>
                  <span className="text-muted d-flex align-items-center"><MapPin className="me-2"/> Ubicación en mapa no registrada</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <h3 className="fw-bold mb-4 text-dark d-flex align-items-center">
        <Leaf className="me-2 text-success" /> 
        {busqueda ? `Resultados para "${busqueda}"` : (cultivadorSeleccionado ? `Cosechas de ${infoCultivador.alias || infoCultivador.nombre}` : 'Todas las Cosechas')}
      </h3>
      
      <div className="row">
        {productosAgrupados.length === 0 ? (
          <div className="col-12">
            <div className="bg-white p-5 rounded-4 shadow-sm border text-center">
              <Search size={40} className="text-muted mb-3 opacity-50" />
              <h5 className="text-dark fw-bold">No encontramos lo que buscas</h5>
              <p className="text-muted">Intenta escribir el nombre de otra fruta o rancho.</p>
            </div>
          </div>
        ) : null}
        
        {productosAgrupados.map((grupo, index) => (
          <div className="col-12 mb-4" key={index}>
            <TarjetaProducto grupo={grupo} agregarAlCarrito={agregarAlCarrito} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PantallaCatalogo;