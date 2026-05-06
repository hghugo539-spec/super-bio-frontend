import React from 'react';
import { ArrowLeft, Package, Clock, ChevronRight } from 'lucide-react';

const PantallaMisPedidos = ({ usuarioActual, tickets, setVista, setTicketActivo }) => {
  
  // Filtramos los tickets correspondientes al usuario actual
  const misTickets = tickets.filter(t => {
    if (usuarioActual?.rol === 'PRODUCTOR') {
      return t.items.some(item => item.productor && item.productor.idUsuario == usuarioActual?.idUsuario);
    } else {
      return t.cliente && t.cliente.idUsuario == usuarioActual?.idUsuario;
    }
  });

  const abrirTicket = (ticket) => {
    setTicketActivo(ticket);
    setVista('ticket_coordinacion');
  };

  return (
    <div className="container py-5 text-start">
      <button 
        onClick={() => setVista(usuarioActual?.rol === 'PRODUCTOR' ? 'mi_panel' : 'catalogo')} 
        className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center"
      >
        <ArrowLeft size={18} className="me-1"/> Volver a mi panel
      </button>

      <h3 className="fw-bold mb-4 text-dark d-flex align-items-center">
        <Package className="me-2 text-success" /> 
        {usuarioActual?.rol === 'PRODUCTOR' ? 'Pedidos Recibidos' : 'Mis Compras y Seguimiento'}
      </h3>

      {misTickets.length === 0 ? (
        <div className="bg-white p-5 rounded-4 shadow-sm border text-center">
          <Package size={50} className="text-muted mb-3 opacity-25" />
          <h5 className="text-dark fw-bold">Aún no hay movimientos</h5>
          <p className="text-muted">Los tickets de coordinación que generes aparecerán aquí.</p>
        </div>
      ) : (
        <div className="row">
          {/* Usamos el índice del map para numerar los pedidos */}
          {misTickets.map((ticket, index) => (
            <div className="col-md-6 col-lg-4 mb-4" key={ticket.id}>
              <div 
                className="card h-100 shadow-sm border-0 rounded-4 overflow-hidden bg-white hover-card" 
                style={{ cursor: 'pointer', transition: 'transform 0.2s', borderTop: '4px solid #198754' }} 
                onClick={() => abrirTicket(ticket)}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div className="card-body p-4 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    
                    {/* --- AQUI ESTÁ EL CAMBIO --- */}
                    {/* OLD: Mostraba el ID feo como TK-9261 */}
                    {/* NEW: Muestra Pedido 1, Pedido 2, etc. */}
                    <span className="fw-bold fs-5 text-success">
                      Pedido {index + 1}
                    </span>
                    
                    <span className={`badge ${ticket.estado === 'Entregado' ? 'bg-success text-white' : 'bg-warning text-dark'} rounded-pill`}>
                      {ticket.estado}
                    </span>
                  </div>
                  <p className="small text-muted mb-3 d-flex align-items-center">
                    <Clock size={14} className="me-1"/> Generado el: {ticket.fecha}
                  </p>
                  
                  <div className="bg-light p-3 rounded-3 mb-4 flex-grow-1 border">
                    <small className="fw-bold d-block mb-1 text-secondary text-uppercase">
                      {usuarioActual?.rol === 'PRODUCTOR' ? `Cliente: ${ticket.cliente?.nombre}` : `Productor: ${ticket.items[0]?.productor?.alias || ticket.items[0]?.productor?.nombre}`}
                    </small>
                    <small className="text-muted d-block mb-2">{ticket.items.length} producto(s) en este ticket</small>
                    <small className="text-success fw-bold d-block">{ticket.mensajes.length} mensajes en el chat</small>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                    <span className="fw-bold text-dark fs-5">${ticket.total.toFixed(2)}</span>
                    <button className="btn btn-sm btn-outline-success rounded-pill d-flex align-items-center fw-bold">
                      Abrir chat <ChevronRight size={16} className="ms-1"/>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PantallaMisPedidos;