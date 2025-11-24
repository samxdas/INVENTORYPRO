import mongoose from "mongoose";

const movimientoSchema = new mongoose.Schema({
    tipo: {
        type: String,
        required: true,
        enum: ['Entrada', 'Salida']
    },
    producto_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: true
    },
    nombreProducto: {
        type: String,
        required: true
    },
    cantidad: {
        type: Number,
        required: true,
        min: 1
    },
    stockAnterior: {
        type: Number,
        required: true
    },
    stockNuevo: {
        type: Number,
        required: true
    },
    descripcion: {
        type: String,
        default: ""
    },
    realizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    fecha: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

export default mongoose.model("Movimiento", movimientoSchema);