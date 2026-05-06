import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { User, LogIn, LogOut, ShoppingCart, X, Trash2, FileText, ClipboardList, Settings, ShieldAlert } from 'lucide-react';

import PantallaInicio from './components/PantallaInicio';
import PantallaLogin from './components/PantallaLogin';
import PantallaRegistroCultivador from './components/PantallaRegistroCultivador';
import PantallaRegistroCliente from './components/PantallaRegistroCliente';
import PantallaRegistroCosecha from './components/PantallaRegistroCosecha';
import PantallaMiPanel from './components/PantallaMiPanel';
import PantallaCatalogo from './components/PantallaCatalogo';
import PantallaEditarPerfil from './components/PantallaEditarPerfil';
import PantallaTicket from './components/PantallaTicket'; 
import PantallaMisPedidos from './components/PantallaMisPedidos';
import PantallaAdmin from './components/PantallaAdmin';

function App() {
  const [vista, setVista] = useState('inicio');
  const [productos, setProductos] = useState([]);
  const [listaCultivadores, setListaCultivadores] = useState([]);
  
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const fileInputRef = useRef(null);
  const [datosRegistro, setDatosRegistro] = useState({ 
    nombre: '', alias: '', correo: '', password: '', rol: 'PRODUCTOR', logo: '',
    horariosAtencion: '', latitud: '', longitud: '', direccion: ''
  });

  const [usuarioActual, setUsuarioActual] = useState(null);
  const [credenciales, setCredenciales] = useState({ correo: '', password: '' });

  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  const [ticketsGenerados, setTicketsGenerados] = useState(() => {
    const ticketsGuardados = localStorage.getItem('ticketsSuperBio');
    return ticketsGuardados ? JSON.parse(ticketsGuardados) : [];
  });
  
  const [ticketActivo, setTicketActivo] = useState(null);

  useEffect(() => {
    localStorage.setItem('ticketsSuperBio', JSON.stringify(ticketsGenerados));
  }, [ticketsGenerados]);

  const actualizarTicket = (ticketModificado) => {
    setTicketsGenerados(prevTickets => prevTickets.map(t => 
      t.id === ticketModificado.id ? ticketModificado : t
    ));
    setTicketActivo(ticketModificado);
  };

  const eliminarTicket = (idTicket) => {
    if (window.confirm("¿Estás seguro que deseas eliminar este ticket de tu historial?")) {
      const nuevosTickets = ticketsGenerados.filter(t => t.id !== idTicket);
      setTicketsGenerados(nuevosTickets);
      if (ticketActivo && ticketActivo.id === idTicket) {
        setTicketActivo(null);
        setVista('mis_pedidos'); 
      }
    }
  };

  useEffect(() => {
    cargarProductos();
    cargarCultivadores();
  }, []);

  const cargarProductos = () => {
    axios.get('http://localhost:8080/api/productos')
      .then(res => setProductos(res.data))
      .catch(err => console.error("Error cargando productos:", err));
  };

  const cargarCultivadores = () => {
    axios.get('http://localhost:8080/api/usuarios')
      .then(res => setListaCultivadores(res.data.filter(u => u.rol === 'PRODUCTOR')))
      .catch(err => console.error("Error cargando cultivadores:", err));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoPerfil(URL.createObjectURL(file)); 
      const reader = new FileReader();
      reader.onloadend = () => setDatosRegistro({ ...datosRegistro, logo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const ejecutarRegistro = (datos = datosRegistro) => {
    if (datos.preventDefault) {
      datos.preventDefault();
      datos = datosRegistro; 
    }
    axios.post('http://localhost:8080/api/usuarios', datos)
      .then(() => {
        alert("¡Registro exitoso! Ahora inicia sesión con tus datos.");
        cargarCultivadores(); 
        setVista('login');
      })
      .catch((err) => {
        console.error("Error en registro:", err);
        alert("Error al registrar usuario. Verifica la conexión.");
      });
  };

  // --- LÓGICA DE LOGIN ACTUALIZADA CON PUERTA TRASERA DE ADMIN ---
  const ejecutarLogin = (e) => {
    e.preventDefault();

    // Verificación exacta de tus credenciales de Administrador
    if (credenciales.correo === 'hghugo539@gmail.com' && credenciales.password === 'Gamer54321') {
      const usuarioAdmin = {
        idUsuario: 'ADMIN-MASTER',
        nombre: 'Hugo',
        alias: 'Super Admin',
        correo: 'hghugo539@gmail.com',
        rol: 'ADMIN' // Nuevo rol exclusivo
      };
      setUsuarioActual(usuarioAdmin);
      setCredenciales({ correo: '', password: '' });
      alert("¡Acceso Autorizado! Bienvenido Administrador Supremo.");
      setVista('admin'); // Mandamos directo al panel de control
      return; // Cortamos la función para que no busque en la base de datos
    }

    // Si no es el admin, sigue el flujo normal buscando en Spring Boot
    axios.post('http://localhost:8080/api/usuarios/login', credenciales)
      .then(response => {
        if (response.data) {
          setUsuarioActual(response.data);
          alert("¡Bienvenido, " + response.data.nombre + "!");
          if (response.data.rol === 'PRODUCTOR') {
            setVista('mi_panel'); 
          } else {
            setVista('catalogo'); 
          }
        }
      })
      .catch(() => alert("Correo o contraseña incorrectos. Intenta de nuevo."));
  };

  const cerrarSesion = () => {
    if(window.confirm("¿Estás seguro de que deseas cerrar sesión?")) {
      setUsuarioActual(null);
      setCredenciales({ correo: '', password: '' });
      setCarrito([]); 
      setVista('inicio');
    }
  };

  const agregarAlCarrito = (producto) => {
    // Evita que el admin meta cosas al carrito
    if (usuarioActual?.rol === 'ADMIN') {
      alert("Los administradores no pueden hacer compras.");
      return;
    }

    if (!usuarioActual) {
      alert("Para agregar productos al carrito, primero debes iniciar sesión o registrarte.");
      setVista('login');
      return; 
    }

    setCarrito(prev => {
      const existe = prev.find(item => item.idProducto === producto.idProducto);
      if (existe) {
        if (existe.cantidad >= producto.stock) {
          alert(`Límite alcanzado: El cultivador solo tiene ${producto.stock} en stock.`);
          return prev;
        }
        return prev.map(item => 
          item.idProducto === producto.idProducto ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      if (producto.stock < 1) {
        alert("Este producto se encuentra agotado.");
        return prev;
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
    setMostrarCarrito(true); 
  };

  const actualizarCantidadCarrito = (idProducto, nuevaCantidad, stockMaximo) => {
    if (nuevaCantidad < 1) return;
    if (nuevaCantidad > stockMaximo) {
      alert(`No puedes agregar más: solo hay ${stockMaximo} unidades disponibles.`);
      return;
    }
    setCarrito(prev => prev.map(item => 
      item.idProducto === idProducto ? { ...item, cantidad: nuevaCantidad } : item
    ));
  };

  const eliminarDelCarrito = (idProducto) => {
    setCarrito(prev => prev.filter(item => item.idProducto !== idProducto));
  };

  const totalArticulos = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce((acc, item) => acc + (item.precioEstimado * item.cantidad), 0);

  const generarTicketDeCompra = () => {
    if (carrito.length === 0) return;
    
    const nuevoTicket = {
      id: 'TK-' + Math.floor(1000 + Math.random() * 9000), 
      fecha: new Date().toLocaleDateString(),
      items: [...carrito],
      total: totalPrecio,
      estado: 'En Coordinación',
      mensajes: [],
      cliente: usuarioActual 
    };

    setTicketsGenerados([nuevoTicket, ...ticketsGenerados]);
    setTicketActivo(nuevoTicket);
    setCarrito([]); 
    setMostrarCarrito(false); 
    setVista('ticket_coordinacion'); 
  };

  const irMiSeccion = () => {
    if (usuarioActual) {
      if (usuarioActual.rol === 'ADMIN') {
        setVista('admin');
      } else if (usuarioActual.rol === 'PRODUCTOR') {
        setVista('mi_panel');
      } else {
        setVista('catalogo');
      }
    } else {
      setVista('inicio');
    }
  };

  return (
    <div className="min-vh-100 bg-light text-start position-relative overflow-hidden">
      
      <nav className="navbar navbar-dark bg-success shadow sticky-top py-3" style={{ borderBottom: '4px solid #146c43' }}>
        <div className="container">
          <span onClick={irMiSeccion} className="navbar-brand fw-bold fs-3 d-flex align-items-center m-0" style={{cursor: 'pointer', textShadow: '1px 1px 2px rgba(0,0,0,0.2)'}}>
            <span className="bg-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm" style={{width: '45px', height: '45px', fontSize: '1.2rem'}}>🌱</span>
            Super Bio
          </span>
          
          <div className="d-flex align-items-center gap-3">
            
            {/* Ocultamos el carrito si es Admin */}
            {vista === 'catalogo' && usuarioActual?.rol !== 'ADMIN' && (
              <button 
                onClick={() => {
                  if (!usuarioActual) {
                    alert("Para ver tu carrito, primero debes iniciar sesión.");
                    setVista('login');
                  } else {
                    setMostrarCarrito(true);
                  }
                }} 
                className="btn btn-light rounded-circle p-0 position-relative d-flex align-items-center justify-content-center shadow-sm text-success"
                style={{width: '45px', height: '45px', transition: 'all 0.3s'}}
              >
                <ShoppingCart size={22} />
                {totalArticulos > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-2 border-white shadow-sm" style={{ fontSize: '0.75rem' }}>
                    {totalArticulos}
                  </span>
                )}
              </button>
            )}

            {usuarioActual ? (
              <div className="d-flex align-items-center bg-white bg-opacity-25 rounded-pill ps-4 pe-1 py-1 border border-light border-opacity-50 shadow-sm">
                <span 
                  className="text-white fw-bold me-3 text-truncate" 
                  style={{ cursor: 'pointer', maxWidth: '150px' }} 
                  onClick={irMiSeccion}
                >
                  👋 Hola, {usuarioActual.alias || usuarioActual.nombre}
                </span>

                {/* BOTÓN EXCLUSIVO DE ADMIN */}
                {usuarioActual.rol === 'ADMIN' && (
                  <button 
                    className="btn btn-sm btn-dark fw-bold rounded-pill d-flex align-items-center shadow-sm px-3 py-2 me-2 border-0" 
                    onClick={() => setVista('admin')}
                  >
                    <ShieldAlert size={16} className="me-1" /> Panel Maestro
                  </button>
                )}

                {/* BOTÓN DE PEDIDOS (Oculto para el Admin) */}
                {usuarioActual.rol !== 'ADMIN' && (
                  <button 
                    className="btn btn-sm btn-warning fw-bold rounded-pill d-flex align-items-center shadow-sm px-3 py-2 me-2 border-0" 
                    onClick={() => setVista('mis_pedidos')} 
                    title="Ver mi historial de tickets"
                  >
                    <ClipboardList size={16} className="me-1" /> Pedidos
                  </button>
                )}

                <button 
                  className="btn btn-sm btn-light text-success fw-bold rounded-pill d-flex align-items-center shadow-sm px-3 py-2" 
                  onClick={cerrarSesion}
                >
                  <LogOut size={16} className="me-1" /> Salir
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-light text-success fw-bold rounded-pill px-4 py-2 shadow-sm d-flex align-items-center border-0" 
                onClick={() => setVista('login')}
              >
                <User size={20} className="me-2" /> Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* --- PANEL LATERAL DEL CARRITO DE COMPRAS --- */}
      {mostrarCarrito && (
        <>
          <div 
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" 
            style={{ zIndex: 1040 }} 
            onClick={() => setMostrarCarrito(false)}
          ></div>
          <div 
            className="position-fixed top-0 end-0 h-100 bg-white shadow-lg p-4 d-flex flex-column animate__animated animate__slideInRight" 
            style={{ width: '100%', maxWidth: '420px', zIndex: 1050 }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
              <h4 className="fw-bold text-success mb-0 d-flex align-items-center">
                <ShoppingCart className="me-2"/> Tu Carrito
              </h4>
              <button onClick={() => setMostrarCarrito(false)} className="btn btn-light rounded-circle p-2">
                <X size={20}/>
              </button>
            </div>

            <div className="flex-grow-1 overflow-auto pe-2">
              {carrito.length === 0 ? (
                <div className="text-center text-muted mt-5">
                  <ShoppingCart size={40} className="opacity-25 mb-3"/>
                  <p>Tu carrito está vacío.</p>
                  <button onClick={() => setMostrarCarrito(false)} className="btn btn-outline-success rounded-pill mt-2">
                    Seguir comprando
                  </button>
                </div>
              ) : (
                carrito.map(item => (
                  <div key={item.idProducto} className="d-flex align-items-center mb-3 p-3 border rounded-4 bg-white shadow-sm">
                    <img 
                      src={item.imagenUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.nombre)}&background=198754&color=fff`} 
                      alt={item.nombre} 
                      className="rounded-3 me-3 object-fit-cover" 
                      style={{width: '70px', height: '70px'}}
                    />
                    
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-0 text-dark text-truncate" style={{maxWidth: '160px'}}>{item.nombre}</h6>
                      <small className="text-muted d-block mb-2">{item.empaque}</small>
                      
                      <div className="d-flex align-items-center justify-content-between mt-1">
                        <div className="d-flex align-items-center border rounded-pill bg-light shadow-sm">
                          <button 
                            onClick={() => actualizarCantidadCarrito(item.idProducto, item.cantidad - 1, item.stock)} 
                            className="btn btn-sm btn-light rounded-circle fw-bold text-dark border-0 px-2" 
                            style={{ width: '28px', height: '28px' }}
                          >
                            -
                          </button>
                          <span className="px-2 fw-bold text-dark small">{item.cantidad}</span>
                          <button 
                            onClick={() => actualizarCantidadCarrito(item.idProducto, item.cantidad + 1, item.stock)} 
                            className="btn btn-sm btn-light rounded-circle fw-bold text-dark border-0 px-2" 
                            style={{ width: '28px', height: '28px' }}
                          >
                            +
                          </button>
                        </div>
                        <span className="text-success fw-bold ms-2">${(item.precioEstimado * item.cantidad).toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <button onClick={() => eliminarDelCarrito(item.idProducto)} className="btn btn-link text-danger p-2 ms-2">
                      <Trash2 size={20}/>
                    </button>
                  </div>
                ))
              )}
            </div>

            {carrito.length > 0 && (
              <div className="border-top pt-3 mt-3 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-bold text-secondary">Total a pagar en entrega:</span>
                  <span className="h4 fw-bold text-dark mb-0">${totalPrecio.toFixed(2)}</span>
                </div>
                <button 
                  onClick={generarTicketDeCompra} 
                  className="btn btn-success w-100 btn-lg rounded-pill fw-bold shadow-sm d-flex align-items-center justify-content-center"
                >
                  <FileText className="me-2" size={20} /> Generar Ticket de Coordinación
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* --- SISTEMA DE RUTAS (VISTAS) --- */}
      
      {vista === 'inicio' && (
        <PantallaInicio setVista={setVista} />
      )}
      
      {vista === 'login' && (
        <PantallaLogin 
          credenciales={credenciales} 
          setCredenciales={setCredenciales} 
          ejecutarLogin={ejecutarLogin} 
          setVista={setVista} 
        />
      )}
      
      {vista === 'registro_cultivador' && (
        <PantallaRegistroCultivador 
          setVista={setVista} 
          ejecutarRegistro={ejecutarRegistro} 
          fotoPerfil={fotoPerfil} 
          fileInputRef={fileInputRef} 
          handleImageChange={handleImageChange} 
          datosRegistro={datosRegistro} 
          setDatosRegistro={setDatosRegistro} 
        />
      )}
      
      {vista === 'registro_cliente' && (
        <PantallaRegistroCliente 
          setVista={setVista} 
          ejecutarRegistro={ejecutarRegistro} 
          datosRegistro={datosRegistro} 
          setDatosRegistro={setDatosRegistro} 
        />
      )}
      
      {vista === 'mi_panel' && (
        <PantallaMiPanel 
          usuarioActual={usuarioActual} 
          productos={productos} 
          setVista={setVista} 
          cargarProductos={cargarProductos} 
        />
      )}
      
      {vista === 'editar_perfil' && (
        <PantallaEditarPerfil 
          usuarioActual={usuarioActual} 
          setUsuarioActual={setUsuarioActual} 
          setVista={setVista} 
        />
      )}
      
      {vista === 'registro_cosecha' && (
        <PantallaRegistroCosecha 
          setVista={setVista} 
          usuarioActual={usuarioActual} 
          cargarProductos={cargarProductos} 
        />
      )}
      
      {vista === 'catalogo' && (
        <PantallaCatalogo 
          setVista={setVista} 
          productos={productos} 
          listaCultivadores={listaCultivadores} 
          agregarAlCarrito={agregarAlCarrito} 
        />
      )}
      
      {vista === 'ticket_coordinacion' && (
        <PantallaTicket 
          ticket={ticketActivo} 
          setVista={setVista} 
          usuarioActual={usuarioActual} 
          actualizarTicket={actualizarTicket} 
          eliminarTicket={eliminarTicket} 
          cargarProductos={cargarProductos} 
        />
      )}

      {vista === 'mis_pedidos' && (
        <PantallaMisPedidos 
          usuarioActual={usuarioActual} 
          tickets={ticketsGenerados} 
          setVista={setVista} 
          setTicketActivo={setTicketActivo} 
          eliminarTicket={eliminarTicket} 
        />
      )}

      {/* VISTA SECRETA DEL ADMINISTRADOR */}
      {vista === 'admin' && <PantallaAdmin setVista={setVista} />}

    </div>
  );
}

export default App;