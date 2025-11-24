import Producto from "../models/Producto.js";

// Crear nuevo producto
export async function productoNuevo(datos) {
    try {
        const productoObj = new Producto({
            codigo: datos.codigo,
            nombre: datos.nombre,
            descripcion: datos.descripcion,
            categoria: datos.categoria,
            precioCompra: datos.precioCompra,
            precioVenta: datos.precioVenta,
            stock: datos.stock || 0,
            stockMinimo: datos.stockMinimo || 5,
            ubicacion: datos.ubicacion,
            estado: datos.estado || 'Activo'
        });
        
        const respuestaMongo = await productoObj.save();
        console.log("✅ Producto guardado en MongoDB");
        return respuestaMongo;
    } catch (error) {
        console.log("❌ ERROR al guardar producto:", error);
        throw error;
    }
}

// Mostrar todos los productos
export async function mostrarProductos() {
    try {
        const productosMongo = await Producto.find();
        console.log(`📦 Se encontraron ${productosMongo.length} productos`);
        return productosMongo;
    } catch (error) {
        console.log("❌ ERROR al mostrar productos:", error);
        throw error;
    }
}

// Buscar producto por ID
export async function buscarProductoId(id) {
    try {
        const productoMongo = await Producto.findById(id);
        return productoMongo;
    } catch (error) {
        console.log("❌ ERROR al buscar producto:", error);
        throw error;
    }
}

// Buscar producto por código
export async function buscarPorCodigo(codigo) {
    try {
        const productoMongo = await Producto.findOne({ codigo: codigo.toUpperCase() });
        return productoMongo;
    } catch (error) {
        console.log("❌ ERROR al buscar por código:", error);
        throw error;
    }
}

// Editar producto
export async function editarProducto(datos) {
    try {
        const respuesta = await Producto.findByIdAndUpdate(
            datos.id,
            {
                codigo: datos.codigo,
                nombre: datos.nombre,
                descripcion: datos.descripcion,
                categoria: datos.categoria,
                precioCompra: datos.precioCompra,
                precioVenta: datos.precioVenta,
                stock: datos.stock,
                stockMinimo: datos.stockMinimo,
                ubicacion: datos.ubicacion,
                estado: datos.estado
            },
            { new: true }
        );
        console.log("🔄 Producto actualizado");
        return respuesta;
    } catch (error) {
        console.log("❌ ERROR al editar producto:", error);
        throw error;
    }
}

// Borrar producto
export async function borrarProducto(id) {
    try {
        const respuesta = await Producto.findByIdAndDelete(id);
        console.log("🗑️ Producto eliminado");
        return respuesta;
    } catch (error) {
        console.log("❌ ERROR al borrar producto:", error);
        throw error;
    }
}

// Buscar productos (por nombre, código o categoría)
export async function buscarProductos(termino) {
    try {
        const productosMongo = await Producto.find({
            $or: [
                { nombre: { $regex: termino, $options: 'i' } },
                { codigo: { $regex: termino, $options: 'i' } },
                { categoria: { $regex: termino, $options: 'i' } }
            ]
        });
        console.log(`🔍 Se encontraron ${productosMongo.length} resultados para: "${termino}"`);
        return productosMongo;
    } catch (error) {
        console.log("❌ ERROR al buscar productos:", error);
        throw error;
    }
}

// Actualizar stock de un producto
export async function actualizarStock(id, nuevaCantidad) {
    try {
        const respuesta = await Producto.findByIdAndUpdate(
            id,
            { stock: nuevaCantidad },
            { new: true }
        );
        return respuesta;
    } catch (error) {
        console.log("❌ ERROR al actualizar stock:", error);
        throw error;
    }
}

// Obtener productos con stock bajo
export async function productosStockBajo() {
    try {
        const productos = await Producto.find({
            $expr: { $lte: ["$stock", "$stockMinimo"] },
            estado: "Activo"
        });
        return productos;
    } catch (error) {
        console.log("❌ ERROR al buscar productos con stock bajo:", error);
        throw error;
    }
}
