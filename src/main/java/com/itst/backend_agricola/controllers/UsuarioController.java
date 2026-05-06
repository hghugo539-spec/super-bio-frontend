package com.itst.backend_agricola.controllers;

import com.itst.backend_agricola.models.Usuario;
import com.itst.backend_agricola.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:3000")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @GetMapping
    public List<Usuario> obtenerUsuarios() {
        return usuarioRepository.findAll();
    }

    @PostMapping
    public Usuario registrarUsuario(@RequestBody Usuario usuario) {
        return usuarioRepository.save(usuario);
    }

    // --- MÉTODO LOGIN A PRUEBA DE ERRORES ---
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario credenciales) {
        Optional<Usuario> usuarioEncontrado = usuarioRepository.findAll().stream()
                // Evitamos que falle si hay usuarios en BD con correos nulos
                .filter(u -> u.getCorreo() != null && u.getPassword() != null 
                          && u.getCorreo().equals(credenciales.getCorreo()) 
                          && u.getPassword().equals(credenciales.getPassword()))
                .findFirst();

        if (usuarioEncontrado.isPresent()) {
            return ResponseEntity.ok(usuarioEncontrado.get());
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Correo o contraseña incorrectos");
    }

    // --- MÉTODO PARA ACTUALIZAR EL PERFIL (CON DIRECCIÓN) ---
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarUsuario(@PathVariable Integer id, @RequestBody Usuario datosNuevos) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);

        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            
            // Actualizamos los datos del rancho, ubicación, dirección y horarios
            usuario.setAlias(datosNuevos.getAlias());
            usuario.setHorariosAtencion(datosNuevos.getHorariosAtencion());
            usuario.setLatitud(datosNuevos.getLatitud());
            usuario.setLongitud(datosNuevos.getLongitud());
            
            // --- AQUÍ GUARDAMOS LA NUEVA DIRECCIÓN ---
            usuario.setDireccion(datosNuevos.getDireccion());
            
            // Solo actualizamos el logo si el usuario subió uno nuevo
            if (datosNuevos.getLogo() != null) {
                usuario.setLogo(datosNuevos.getLogo());
            }
            
            usuarioRepository.save(usuario);
            return ResponseEntity.ok(usuario);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado");
        }
    }
}