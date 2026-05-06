import React, { useState } from 'react';
import { ArrowLeft, Camera, Clock, Map, Navigation, MapPin } from 'lucide-react';

const PantallaRegistroCultivador = ({ 
  setVista, 
  ejecutarRegistro, 
  fotoPerfil, 
  fileInputRef, 
  handleImageChange, 
  datosRegistro, 
  setDatosRegistro 
}) => {
  
  // Estados locales para estructurar los horarios desde el registro
  const [horarioSemana, setHorarioSemana] = useState({ inicio: '08:00', fin: '17:00' });
  const [sabado, setSabado] = useState({ activo: false, inicio: '08:00', fin: '14:00' });
  const [domingo, setDomingo] = useState({ activo: false, inicio: '08:00', fin: '14:00' });

  // Función del GPS mágico
  const obtenerUbicacionPorGPS = () => {
    if (navigator.geolocation) {
      alert("Buscando tu ubicación... asegúrate de darle 'Permitir' al navegador.");
      navigator.geolocation.getCurrentPosition(
        (posicion) => {
          setDatosRegistro({
            ...datosRegistro, 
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

  // Función para procesar todo antes de enviar a App.js
  const handleSubmit = (e) => {
    e.preventDefault();

    // Armamos el horario como en la edición
    let horarioFinal = `Lun-Vie: ${horarioSemana.inicio} a ${horarioSemana.fin}`;
    if (sabado.activo) horarioFinal += ` | Sáb: ${sabado.inicio} a ${sabado.fin}`;
    if (domingo.activo) horarioFinal += ` | Dom: ${domingo.inicio} a ${domingo.fin}`;

    // Le pasamos a ejecutarRegistro un objeto con el horario ya convertido en texto
    const payload = {
      ...datosRegistro,
      horariosAtencion: horarioFinal
    };

    ejecutarRegistro(payload);
  };

  return (
    <div className="container py-5 text-start">
      <button onClick={() => setVista('inicio')} className="btn btn-link text-success p-0 mb-4 text-decoration-none d-flex align-items-center">
        <ArrowLeft size={18} className="me-1"/> Volver al inicio
      </button>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-lg-5">
            <h2 className="fw-bold text-success mb-4 text-center">Registro de Cultivador</h2>

            <form onSubmit={handleSubmit}>
              
              {/* SUBIR FOTO O LOGO */}
              <div className="d-flex flex-column align-items-center mb-5">
                <div 
                  className="rounded-circle border d-flex align-items-center justify-content-center mb-3 shadow-sm" 
                  style={{ width: '100px', height: '100px', cursor: 'pointer', overflow: 'hidden', backgroundColor: '#f8f9fa' }}
                  onClick={() => fileInputRef.current.click()}
                >
                  {fotoPerfil ? (
                    <img src={fotoPerfil} alt="Perfil" className="w-100 h-100 object-fit-cover" />
                  ) : (
                    <Camera size={30} className="text-success opacity-75" />
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="d-none" />
                <button type="button" className="btn btn-outline-success btn-sm rounded-pill" onClick={() => fileInputRef.current.click()}>
                  Subir Logo o Foto
                </button>
              </div>

              {/* 1. DATOS PERSONALES */}
              <h5 className="fw-bold border-bottom pb-2 mb-4 text-secondary">1. Datos Personales</h5>
              <div className="row mb-4">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Nombre Completo</label>
                  <input type="text" className="form-control" value={datosRegistro.nombre || ''} onChange={(e) => setDatosRegistro({...datosRegistro, nombre: e.target.value})} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Nombre del Rancho / Negocio</label>
                  <input type="text" className="form-control" value={datosRegistro.alias || ''} onChange={(e) => setDatosRegistro({...datosRegistro, alias: e.target.value})} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Correo Electrónico</label>
                  <input type="email" className="form-control" value={datosRegistro.correo || ''} onChange={(e) => setDatosRegistro({...datosRegistro, correo: e.target.value})} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Contraseña</label>
                  <input type="password" className="form-control" value={datosRegistro.password || ''} onChange={(e) => setDatosRegistro({...datosRegistro, password: e.target.value})} required />
                </div>
              </div>

              {/* 2. HORARIOS DE ATENCIÓN */}
              <h5 className="fw-bold border-bottom pb-2 mb-4 text-secondary mt-4">2. Horarios de Atención</h5>
              <div className="bg-light p-4 rounded-4 border mb-4">
                {/* Lunes a Viernes */}
                <div className="row mb-3 align-items-end">
                  <div className="col-md-4 fw-bold text-secondary d-flex align-items-center"><Clock size={16} className="me-2 text-success"/> Lunes a Viernes</div>
                  <div className="col-md-4">
                    <small>Apertura</small>
                    <input type="time" className="form-control" value={horarioSemana.inicio} onChange={(e) => setHorarioSemana({...horarioSemana, inicio: e.target.value})} required/>
                  </div>
                  <div className="col-md-4">
                    <small>Cierre</small>
                    <input type="time" className="form-control" value={horarioSemana.fin} onChange={(e) => setHorarioSemana({...horarioSemana, fin: e.target.value})} required/>
                  </div>
                </div>

                {/* Sábado */}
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

                {/* Domingo */}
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

              {/* 3. UBICACIÓN Y ENTREGAS */}
              <h5 className="fw-bold border-bottom pb-2 mb-4 text-secondary mt-4">3. Ubicación y Entregas</h5>
              <div className="bg-light p-4 rounded-4 border mb-4">
                <div className="mb-4">
                  <label className="form-label fw-bold text-secondary d-flex align-items-center"><MapPin size={16} className="me-2 text-success"/> Dirección Completa</label>
                  <input type="text" className="form-control" value={datosRegistro.direccion || ''} onChange={(e) => setDatosRegistro({...datosRegistro, direccion: e.target.value})} placeholder="Ej. Calle Principal, Teteles de Ávila Castillo, C.P. 73730" required />
                </div>

                <div className="row align-items-end mb-3">
                  <div className="col-md-5 mb-3 mb-md-0">
                    <label className="form-label fw-bold text-secondary">Latitud</label>
                    <input type="number" step="any" className="form-control" value={datosRegistro.latitud || ''} onChange={(e) => setDatosRegistro({...datosRegistro, latitud: e.target.value})} required />
                  </div>
                  <div className="col-md-5 mb-3 mb-md-0">
                    <label className="form-label fw-bold text-secondary">Longitud</label>
                    <input type="number" step="any" className="form-control" value={datosRegistro.longitud || ''} onChange={(e) => setDatosRegistro({...datosRegistro, longitud: e.target.value})} required />
                  </div>
                  <div className="col-md-2 text-end">
                    <button type="button" onClick={obtenerUbicacionPorGPS} className="btn btn-primary w-100 rounded-3 d-flex align-items-center justify-content-center py-2" title="Detectar mi ubicación actual">
                      <Navigation size={20} />
                    </button>
                  </div>
                </div>

                {/* VISTA PREVIA DEL MAPA */}
                {datosRegistro.latitud && datosRegistro.longitud && (
                  <div className="rounded-3 overflow-hidden shadow-sm border mt-3" style={{ height: '200px' }}>
                    <iframe 
                      width="100%" 
                      height="100%" 
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={`https://www.google.com/maps?q=${datosRegistro.latitud},${datosRegistro.longitud}&hl=es&z=15&output=embed`}
                      title="Vista Previa de Ubicación"
                    ></iframe>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-success btn-lg w-100 rounded-pill fw-bold shadow mt-2">
                Registrar mi Rancho
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PantallaRegistroCultivador;