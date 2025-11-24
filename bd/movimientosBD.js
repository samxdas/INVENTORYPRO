import Movimiento from "../models/Movimiento.js";
import { buscarProductoId, actualizarStock } from "./productosBD.js";

// Registrar nuevo movimiento
export async function registrarMovimiento(datos) {
    try {
        // Obtener el producto
        const producto = await buscarProductoId(datos.producto_id);
        
        if (!producto) {
            throw new Error("Producto no encontrado");
        }

        // Verificar que el producto esté activo
        if (producto.estado !== "Activo") {
            throw new Error("No se pueden registrar movimientos en productos inactivos");
        }
        
        // Calcular nuevo stock
        let stockNuevo = producto.stock;
        
        if (datos.tipo === "Entrada") {
            stockNuevo = producto.stock + parseInt(datos.cantidad);
        } else if (datos.tipo === "Salida") {
            stockNuevo = producto.stock - parseInt(datos.cantidad);
            
            if (stockNuevo < 0) {
                throw new Error("Stock insuficiente para realizar la salida");
            }
        }
        
        // Crear el movimiento SIN motivo
        const movimientoObj = new Movimiento({
            tipo: datos.tipo,
            producto_id: datos.producto_id,
            nombreProducto: producto.nombre,
            cantidad: datos.cantidad,
            stockAnterior: producto.stock,
            stockNuevo: stockNuevo,
            descripcion: datos.descripcion || "",
            realizadoPor: datos.realizadoPor
        });
        
        // Guardar el movimiento
        const respuestaMongo = await movimientoObj.save();
        
        // Actualizar el stock del producto
        await actualizarStock(datos.producto_id, stockNuevo);
        
        console.log("✅ Movimiento registrado y stock actualizado");
        return respuestaMongo;
    } catch (error) {
        console.log("❌ ERROR al registrar movimiento:", error);
        throw error;
    }
}

// Mostrar todos los movimientos
export async function mostrarMovimientos() {
    try {
        const movimientosMongo = await Movimiento.find()
            .populate('realizadoPor', 'nombre usuario')
            .sort({ fecha: -1 });
        return movimientosMongo;
    } catch (error) {
        console.log("❌ ERROR al mostrar movimientos:", error);
        throw error;
    }
}

// Mostrar movimientos por producto
export async function movimientosPorProducto(producto_id) {
    try {
        const movimientos = await Movimiento.find({ producto_id: producto_id })
            .populate('realizadoPor', 'nombre usuario')
            .sort({ fecha: -1 });
        return movimientos;
    } catch (error) {
        console.log("❌ ERROR al buscar movimientos del producto:", error);
        throw error;
    }
}

// Mostrar movimientos por tipo
export async function movimientosPorTipo(tipo) {
    try {
        const movimientos = await Movimiento.find({ tipo: tipo })
            .populate('realizadoPor', 'nombre usuario')
            .sort({ fecha: -1 });
        return movimientos;
    } catch (error) {
        console.log("❌ ERROR al buscar movimientos por tipo:", error);
        throw error;
    }
}

// Mostrar movimientos por fecha
export async function movimientosPorFecha(fechaInicio, fechaFin) {
    try {
        const movimientos = await Movimiento.find({
            fecha: {
                $gte: fechaInicio,
                $lte: fechaFin
            }
        })
        .populate('realizadoPor', 'nombre usuario')
        .sort({ fecha: -1 });
        return movimientos;
    } catch (error) {
        console.log("❌ ERROR al buscar movimientos por fecha:", error);
        throw error;
    }
}

// Limpiar historial de movimientos
export async function limpiarHistorial() {
    try {
        await Movimiento.deleteMany({});
        console.log("🗑️ Historial de movimientos limpiado");
    } catch (error) {
        console.log("❌ ERROR al limpiar historial:", error);
        throw error;
    }
}
