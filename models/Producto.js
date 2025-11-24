import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        default: ""
    },
    categoria: {
        type: String,
        required: true,
        enum: ['Electrónica', 'Alimentos', 'Ropa', 'Hogar', 'Herramientas', 'Oficina', 'Otros']
    },
    precioCompra: {
        type: Number,
        required: true,
        min: 0
    },
    precioVenta: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        default: 0,
        min: 0
    },
    stockMinimo: {
        type: Number,
        default: 5,
        min: 0
    },
    ubicacion: {
        type: String,
        default: "Almacén General"
    },
    estado: {
        type: String,
        enum: ['Activo', 'Inactivo'],
        default: 'Activo'
    }
}, {
    timestamps: true
});

export default mongoose.model("Producto", productoSchema);
