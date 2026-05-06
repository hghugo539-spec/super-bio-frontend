package com.itst.backend_agricola.models;

import jakarta.persistence.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonFormat;

@Entity
@Table(name = "productos")
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idProducto;

    // Aquí está la relación que nos faltaba
    @ManyToOne
    @JoinColumn(name = "id_productor")
    private Usuario productor;

    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre;

    @Column(name = "descripcion", columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "temporada", length = 50)
    private String temporada;

    @Column(name = "calidad", length = 20)
    private String calidad;

    // --- PROTECCIÓN PARA LA FECHA DE REACT ---
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Column(name = "fecha_corte")
    private LocalDate fechaCorte;

    @Column(name = "tiempo_vida_dias")
    private Integer tiempoVidaDias;

    @Column(name = "empaque", length = 50)
    private String empaque;

    @Column(name = "stock", nullable = false)
    private Double stock;

    @Column(name = "precio_estimado", nullable = false)
    private Double precioEstimado;

    // --- CORRECCIÓN PARA RECIBIR IMÁGENES GIGANTES ---
    @Column(name = "imagen_url", columnDefinition = "TEXT")
    private String imagenUrl;

    // --- Getters y Setters ---

    public Integer getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(Integer idProducto) {
        this.idProducto = idProducto;
    }

    public Usuario getProductor() {
        return productor;
    }

    public void setProductor(Usuario productor) {
        this.productor = productor;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getTemporada() {
        return temporada;
    }

    public void setTemporada(String temporada) {
        this.temporada = temporada;
    }

    public String getCalidad() {
        return calidad;
    }

    public void setCalidad(String calidad) {
        this.calidad = calidad;
    }

    public LocalDate getFechaCorte() {
        return fechaCorte;
    }

    public void setFechaCorte(LocalDate fechaCorte) {
        this.fechaCorte = fechaCorte;
    }

    public Integer getTiempoVidaDias() {
        return tiempoVidaDias;
    }

    public void setTiempoVidaDias(Integer tiempoVidaDias) {
        this.tiempoVidaDias = tiempoVidaDias;
    }

    public String getEmpaque() {
        return empaque;
    }

    public void setEmpaque(String empaque) {
        this.empaque = empaque;
    }

    public Double getStock() {
        return stock;
    }

    public void setStock(Double stock) {
        this.stock = stock;
    }

    public Double getPrecioEstimado() {
        return precioEstimado;
    }

    public void setPrecioEstimado(Double precioEstimado) {
        this.precioEstimado = precioEstimado;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }
}