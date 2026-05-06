package com.itst.backend_agricola.repositories;

import com.itst.backend_agricola.models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {
    // Aquí después podremos agregar búsquedas personalizadas, por ejemplo:
    // Usuario findByCorreo(String correo);
}