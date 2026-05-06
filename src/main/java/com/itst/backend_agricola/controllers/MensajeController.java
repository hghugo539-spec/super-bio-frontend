package com.itst.backend_agricola.controllers;

import com.itst.backend_agricola.models.MensajeInterno;
import com.itst.backend_agricola.repositories.MensajeInternoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mensajes")
@CrossOrigin(origins = "*")
public class MensajeController {

    @Autowired
    private MensajeInternoRepository mensajeRepository;

    @GetMapping
    public List<MensajeInterno> obtenerMensajes() {
        return mensajeRepository.findAll();
    }

    @PostMapping
    public MensajeInterno enviarMensaje(@RequestBody MensajeInterno mensaje) {
        return mensajeRepository.save(mensaje);
    }
}