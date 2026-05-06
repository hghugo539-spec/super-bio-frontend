import React, { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, MapPin, Send, CheckCircle, Package, MessageSquare, Info, ExternalLink, CheckSquare, Trash2 } from 'lucide-react';

const PantallaTicket = ({ ticket, setVista, usuarioActual, actualizarTicket, eliminarTicket, cargarProductos }) => {
  const [nuevoMensaje, setNuevoMensaje] = useState('');

  const productor = ticket?.items[0]?.productor;

  const enviarMensaje = (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const rolActual = usuarioActual?.rol === 'PRODUCTOR' ? 'Productor' : 'Cliente';

    const msj = {
      id: Date.now(),
      emisor: rolActual,
      texto: nuevoMensaje,
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const ticketActualizado = {
      ...ticket,
      mensajes: [...ticket.mensajes, msj]
    };

    actualizarTicket(ticketActualizado);
    setNuevoMensaje('');
  };

  // --- LÓGICA CORREGIDA PARA DESCONTAR STOCK ---
  const marcarComoEntregado = async () => {
    if (window.confirm("¿Confirmas que el cliente ya pagó y recogió su pedido? El stock se descontará automáticamente del sistema.")) {
      try {
        // 1. Recorremos los productos del ticket
        for (const item of ticket.items) {
          const stockRestante = item.stock - item.cantidad;
          
          // LA MAGIA ESTÁ AQUÍ: Extraemos "cantidad" para que no se envíe a Java, 
          // y guardamos el resto de los datos en "productoLimpio"
          const { cantidad, ...productoLimpio } = item;
          
          // Le asignamos el nuevo stock al producto limpio
          productoLimpio.stock = stockRestante >= 0 ? stockRestante : 0;

          // Lo mandamos a la base de datos
          await axios.put(`http://localhost:8080/api/productos/${item.idProducto}`, productoLimpio);
        }
        
        // 2. Actualizamos el estado del ticket a entregado
        const ticketActualizado = { ...ticket, estado: 'Entregado' };
        actualizarTicket(ticketActualizado);
        
        // 3. Refrescamos los productos para que el panel del productor vea el nuevo stock
        cargarProductos(); 
        
        alert("¡Pedido completado! El stock ha sido descontado correctamente.");
      } catch (error) {
        console.error("Error al actualizar el stock:", error);
        alert("Hubo un problema de conexión al intentar descontar el stock. Revisa que tu servidor Spring Boot esté encendido.");
      }
    }
  };

  if (!ticket) return null;

  return (
    <div className="container py-5 text-start">
      <button 
        onClick={() => setVista(usuarioActual?.rol === 'PRODUCTOR' ? 'mis_pedidos' : 'catalogo')} 
        className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center"
      >
        <ArrowLeft size={18} className="me-1"/> Volver atrás
      </button>

      <div className="row">
        {/* LADO IZQUIERDO: DETALLES DEL TICKET */}
        <div className="col-lg-5 mb-4">
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4">
            <div className="bg-success p-4 text-white text-center">
              <CheckCircle size={50} className="mb-2 opacity-75" />
              <h3 className="fw-bold mb-0">Ticket de Coordinación</h3>
              <p className="mb-0 opacity-75">Orden {ticket.id}</p>
            </div>
            
            <div className="card-body p-4 bg-light">
              <span className={`badge mb-3 px-3 py-2 rounded-pill shadow-sm ${ticket.estado === 'Entregado' ? 'bg-success text-white' : 'bg-warning text-dark'}`}>
                Estado: {ticket.estado}
              </span>
              
              <h6 className="fw-bold text-secondary text-uppercase small mb-3">Resumen del pedido</h6>
              <ul className="list-group list-group-flush rounded-3 shadow-sm mb-4">
                {ticket.items.map((item, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center p-3 bg-white border-0 border-bottom">
                    <div className="d-flex align-items-center">
                      <div className="bg-light p-2 rounded-3 me-3">
                        <Package size={20} className="text-success"/>
                      </div>
                      <div>
                        <h6 className="mb-0 fw-bold">{item.nombre}</h6>
                        <small className="text-muted">{item.cantidad} x {item.empaque}</small>
                      </div>
                    </div>
                    <span className="fw-bold text-success">${(item.precioEstimado * item.cantidad).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              
              <div className="d-flex justify-content-between align-items-center p-3 bg-white rounded-3 shadow-sm border border-success border-opacity-25">
                <span className="fw-bold text-secondary">Total a pagar:</span>
                <span className="h4 fw-bold text-dark mb-0">${ticket.total.toFixed(2)}</span>
              </div>

              {/* BOTÓN PARA MARCAR COMO ENTREGADO */}
              {usuarioActual?.rol === 'PRODUCTOR' && ticket.estado !== 'Entregado' && (
                <button 
                  onClick={marcarComoEntregado}
                  className="btn btn-success w-100 mt-3 py-2 fw-bold shadow-sm d-flex align-items-center justify-content-center"
                >
                  <CheckSquare size={20} className="me-2"/> Marcar Pedido como Entregado
                </button>
              )}

              {/* BOTÓN DE ELIMINAR */}
              {ticket.estado === 'Entregado' && (
                <button 
                  onClick={() => eliminarTicket(ticket.id)}
                  className="btn btn-outline-danger w-100 mt-3 py-2 fw-bold shadow-sm d-flex align-items-center justify-content-center"
                >
                  <Trash2 size={20} className="me-2"/> Eliminar Ticket del Historial
                </button>
              )}
            </div>
          </div>

          {productor?.latitud && productor?.longitud && (
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
              <div className="card-body p-4 bg-white">
                <h6 className="fw-bold text-dark mb-3 d-flex align-items-center">
                  <MapPin size={18} className="me-2 text-success"/> Punto de Entrega
                </h6>
                <div className="rounded-4 overflow-hidden shadow-sm position-relative" style={{ height: '200px' }}>
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${productor.latitud},${productor.longitud}`} 
                    target="_blank" rel="noreferrer"
                    className="position-absolute top-0 start-0 m-2 btn btn-sm btn-light shadow-sm d-flex align-items-center fw-bold text-primary"
                    style={{ zIndex: 10 }}
                  >
                    Abrir en Maps <ExternalLink size={14} className="ms-1"/>
                  </a>
                  <iframe 
                    width="100%" height="100%" frameBorder="0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                    src={`https://maps.google.com/maps?q=${productor.latitud},${productor.longitud}&hl=es&z=15&output=embed`}
                    title="Mapa Punto de Entrega"
                  ></iframe>
                </div>
                <small className="text-muted mt-3 d-block text-center">{productor.direccion}</small>
              </div>
            </div>
          )}
        </div>

        {/* LADO DERECHO: BUZÓN DE MENSAJES */}
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 rounded-4 h-100 d-flex flex-column bg-white">
            <div className="p-4 border-bottom d-flex align-items-center">
              <div className="bg-success bg-opacity-10 p-2 rounded-circle me-3">
                <MessageSquare size={24} className="text-success" />
              </div>
              <div>
                <h5 className="fw-bold mb-0">Buzón de Coordinación</h5>
                <small className="text-muted">Chat directo entre Productor y Cliente</small>
              </div>
            </div>

            <div className="flex-grow-1 p-4 overflow-auto bg-light" style={{ minHeight: '400px', maxHeight: '500px' }}>
              <div className="text-center mb-4">
                <span className="badge bg-secondary bg-opacity-25 text-secondary rounded-pill px-3 py-1">
                  Ticket Creado el {ticket.fecha}
                </span>
              </div>
              
              {ticket.estado !== 'Entregado' ? (
                <div className="alert alert-success d-flex align-items-start small shadow-sm border-0 rounded-3 mb-4">
                  <Info size={16} className="me-2 flex-shrink-0 mt-1"/>
                  <div>
                    <strong>¡Pedido registrado!</strong> Usa este chat para coordinar la hora y el lugar de entrega. Recuerda que el pago se hace en persona.
                  </div>
                </div>
              ) : (
                <div className="alert alert-secondary d-flex align-items-start small shadow-sm border-0 rounded-3 mb-4">
                  <CheckCircle size={16} className="me-2 flex-shrink-0 mt-1"/>
                  <div>
                    <strong>Venta Concluida.</strong> Este pedido ya fue entregado y pagado. El stock se ha actualizado en el sistema.
                  </div>
                </div>
              )}

              {ticket.mensajes.map((msj) => {
                const soyYo = (usuarioActual?.rol === 'PRODUCTOR' && msj.emisor === 'Productor') || 
                              (usuarioActual?.rol !== 'PRODUCTOR' && msj.emisor === 'Cliente');

                return (
                  <div key={msj.id} className={`d-flex mb-3 ${soyYo ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div 
                      className={`p-3 rounded-4 shadow-sm ${soyYo ? 'bg-success text-white' : 'bg-white border'}`} 
                      style={{ maxWidth: '75%', borderBottomRightRadius: soyYo ? '0' : '1rem', borderBottomLeftRadius: soyYo ? '1rem' : '0' }}
                    >
                      <small className={`d-block fw-bold mb-1 ${soyYo ? 'text-light' : 'text-success'}`}>{msj.emisor}</small>
                      <p className="mb-1">{msj.texto}</p>
                      <small className={`d-block text-end ${soyYo ? 'text-white text-opacity-75' : 'text-muted'}`} style={{ fontSize: '0.7rem' }}>
                        {msj.hora}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-white border-top">
              {ticket.estado !== 'Entregado' ? (
                <form onSubmit={enviarMensaje} className="d-flex gap-2">
                  <input 
                    type="text" 
                    className="form-control rounded-pill bg-light border-0 shadow-none px-4" 
                    placeholder="Escribe un mensaje aquí..." 
                    value={nuevoMensaje}
                    onChange={(e) => setNuevoMensaje(e.target.value)}
                  />
                  <button 
                    type="submit" 
                    className="btn btn-success rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                    style={{ width: '45px', height: '45px' }}
                    disabled={!nuevoMensaje.trim()}
                  >
                    <Send size={18} className="ms-1"/>
                  </button>
                </form>
              ) : (
                <div className="text-center text-muted small py-2 fw-semibold">
                  El chat se encuentra deshabilitado para pedidos entregados.
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default PantallaTicket;