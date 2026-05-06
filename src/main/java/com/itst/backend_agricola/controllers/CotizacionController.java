package com.itst.backend_agricola.controllers;

import com.itst.backend_agricola.models.Cotizacion;
import com.itst.backend_agricola.repositories.CotizacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cotizaciones")
@CrossOrigin(origins = "*")
public class CotizacionController {

    @Autowired
    private CotizacionRepository cotizacionRepository;

    @GetMapping
    public List<Cotizacion> obtenerCotizaciones() {
        return cotizacionRepository.findAll();
    }

    @PostMapping
    public Cotizacion crearCotizacion(@RequestBody Cotizacion cotizacion) {
        return cotizacionRepository.save(cotizacion);
    }
}