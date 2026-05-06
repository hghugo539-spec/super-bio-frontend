import React, { useState, useRef } from 'react';
import axios from 'axios';
import { ArrowLeft, Clock, Save, Store, Map, Navigation, Camera } from 'lucide-react';

const PantallaEditarPerfil = ({ usuarioActual, setUsuarioActual, setVista }) => {
  const [datos, setDatos] = useState({ ...usuarioActual });
  
  // Referencia y estado para la nueva foto de perfil
  const fileInputRef = useRef(null);
  const [fotoVistaPrevia, setFotoVistaPrevia] = useState(usuarioActual?.logo || null);

  const [horarioSemana, setHorarioSemana] = useState({ inicio: '08:00', fin: '17:00' });
  const [sabado, setSabado] = useState({ activo: false, inicio: '08:00', fin: '14:00' });
  const [domingo, setDomingo] = useState({ activo: false, inicio: '08:00', fin: '14:00' });

  // Función para manejar el cambio de imagen
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoVistaPrevia(URL.createObjectURL(file)); 
      const reader = new FileReader();
      reader.onloadend = () => setDatos({ ...datos, logo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const obtenerUbicacionPorGPS = () => {
    if (navigator.geolocation) {
      alert("Buscando tu ubicación... asegúrate de darle 'Permitir' al navegador.");
      navigator.geolocation.getCurrentPosition(
        (posicion) => {
          setDatos({
            ...datos, 
            latitud: posicion.coords.latitude, 
            longitud: posicion.coords.longitude
          });
        },
        (error) => {
          alert("No se pudo obtener la ubicación. Verifica los permisos de tu navegador.");
        }
      );
    } else {
      alert("Tu navegador no soporta geolocalización.");
    }
  };

  const guardarCambios = (e) => {
    e.preventDefault();

    let horarioFinal = `Lun-Vie: ${horarioSemana.inicio} a ${horarioSemana.fin}`;
    if (sabado.activo) horarioFinal += ` | Sáb: ${sabado.inicio} a ${sabado.fin}`;
    if (domingo.activo) horarioFinal += ` | Dom: ${domingo.inicio} a ${domingo.fin}`;

    const payload = {
      ...datos,
      horariosAtencion: horarioFinal 
    };

    axios.put(`http://localhost:8080/api/usuarios/${usuarioActual.idUsuario}`, payload)
      .then(res => {
        setUsuarioActual(res.data);
        alert("¡Perfil actualizado con éxito!");
        setVista('mi_panel');
      })
      .catch(() => alert("Error al actualizar la información."));
  };

  return (
    <div className="container py-5 text-start">
      <button onClick={() => setVista('mi_panel')} className="btn btn-link text-success mb-4 p-0 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver al Panel
      </button>
      
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-lg-5">
            <h3 className="fw-bold text-success mb-4 d-flex align-items-center border-bottom pb-3">
              <Store className="me-2"/> Perfil y Ubicación del Rancho
            </h3>
            
            <form onSubmit={guardarCambios}>
              
              {/* LA NUEVA SECCIÓN DE FOTOGRAFÍA (Idéntica a la de registro) */}
              <div className="d-flex flex-column align-items-center mb-5">
                <div 
                  className="rounded-circle border d-flex align-items-center justify-content-center mb-3 shadow-sm" 
                  style={{ width: '100px', height: '100px', cursor: 'pointer', overflow: 'hidden', backgroundColor: '#f8f9fa' }}
                  onClick={() => fileInputRef.current.click()}
                >
                  {fotoVistaPrevia ? (
                    <img src={fotoVistaPrevia} alt="Perfil" className="w-100 h-100 object-fit-cover" />
                  ) : (
                    <Camera size={30} className="text-success opacity-75" />
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="d-none" />
                <button type="button" className="btn btn-outline-success btn-sm rounded-pill fw-bold" onClick={() => fileInputRef.current.click()}>
                  Cambiar Logo del Rancho
                </button>
              </div>

              {/* 1. DATOS BÁSICOS */}
              <div className="mb-4">
                <label className="form-label fw-bold text-secondary">Nombre de tu Rancho o Negocio</label>
                <input type="text" className="form-control form-control-lg" value={datos.alias || ''} onChange={(e) => setDatos({...datos, alias: e.target.value})} required />
              </div>

              {/* 2. SECCIÓN DE HORARIOS */}
              <div className="bg-light p-4 rounded-4 border mb-4">
                <h5 className="fw-bold d-flex align-items-center mb-3"><Clock size={18} className="me-2 text-success"/> Días y Horas de Atención</h5>
                
                <div className="row mb-3 align-items-end">
                  <div className="col-md-4 fw-bold text-secondary">Lunes a Viernes</div>
                  <div className="col-md-4">
                    <small>Apertura</small>
                    <input type="time" className="form-control" value={horarioSemana.inicio} onChange={(e) => setHorarioSemana({...horarioSemana, inicio: e.target.value})} required/>
                  </div>
                  <div className="col-md-4">
                    <small>Cierre</small>
                    <input type="time" className="form-control" value={horarioSemana.fin} onChange={(e) => setHorarioSemana({...horarioSemana, fin: e.target.value})} required/>
                  </div>
                </div>

                <div className="row mb-3 align-items-end border-top pt-3">
                  <div className="col-md-4">
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" checked={sabado.activo} onChange={(e) => setSabado({...sabado, activo: e.target.checked})} />
                      <label className="form-check-label fw-bold text-secondary">Trabajo en Sábado</label>
                    </div>
                  </div>
                  {sabado.activo && (
                    <>
                      <div className="col-md-4"><input type="time" className="form-control" value={sabado.inicio} onChange={(e) => setSabado({...sabado, inicio: e.target.value})}/></div>
                      <div className="col-md-4"><input type="time" className="form-control" value={sabado.fin} onChange={(e) => setSabado({...sabado, fin: e.target.value})}/></div>
                    </>
                  )}
                </div>

                <div className="row align-items-end border-top pt-3">
                  <div className="col-md-4">
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" checked={domingo.activo} onChange={(e) => setDomingo({...domingo, activo: e.target.checked})} />
                      <label className="form-check-label fw-bold text-secondary">Trabajo en Domingo</label>
                    </div>
                  </div>
                  {domingo.activo && (
                    <>
                      <div className="col-md-4"><input type="time" className="form-control" value={domingo.inicio} onChange={(e) => setDomingo({...domingo, inicio: e.target.value})}/></div>
                      <div className="col-md-4"><input type="time" className="form-control" value={domingo.fin} onChange={(e) => setDomingo({...domingo, fin: e.target.value})}/></div>
                    </>
                  )}
                </div>
              </div>

              {/* 3. SECCIÓN DE UBICACIÓN */}
              <div className="bg-light p-4 rounded-4 border mb-4">
                <h5 className="fw-bold d-flex align-items-center mb-3"><Map className="me-2 text-success"/> Dirección y Coordenadas</h5>
                
                <div className="mb-4">
                  <label className="form-label fw-bold text-secondary">Dirección Completa</label>
                  <input type="text" className="form-control" value={datos.direccion || ''} onChange={(e) => setDatos({...datos, direccion: e.target.value})} placeholder="Ej. Calle Principal, Teteles de Ávila Castillo, C.P. 73730" required />
                </div>

                <div className="row align-items-end mb-3">
                  <div className="col-md-5 mb-3 mb-md-0">
                    <label className="form-label fw-bold text-secondary">Latitud</label>
                    <input type="number" step="any" className="form-control" value={datos.latitud || ''} onChange={(e) => setDatos({...datos, latitud: e.target.value})} required />
                  </div>
                  <div className="col-md-5 mb-3 mb-md-0">
                    <label className="form-label fw-bold text-secondary">Longitud</label>
                    <input type="number" step="any" className="form-control" value={datos.longitud || ''} onChange={(e) => setDatos({...datos, longitud: e.target.value})} required />
                  </div>
                  <div className="col-md-2 text-end">
                    <button type="button" onClick={obtenerUbicacionPorGPS} className="btn btn-primary w-100 rounded-3 d-flex align-items-center justify-content-center py-2" title="Detectar mi ubicación actual">
                      <Navigation size={20} />
                    </button>
                  </div>
                </div>

                {datos.latitud && datos.longitud && (
                  <div className="rounded-3 overflow-hidden shadow-sm border mt-3" style={{ height: '200px' }}>
                    <iframe 
                      width="100%" 
                      height="100%" 
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={`https://www.google.com/maps?q=${datos.latitud},${datos.longitud}&hl=es&z=15&output=embed`}
                      title="Vista Previa de Ubicación"
                    ></iframe>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-success btn-lg w-100 rounded-pill fw-bold shadow mt-2">
                <Save className="me-2"/> Guardar Cambios
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaEditarPerfil;