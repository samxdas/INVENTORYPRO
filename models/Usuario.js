import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    usuario: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        required: true,
        enum: ["admin", "usuario"],
        default: "usuario"
    },
    foto: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

export default mongoose.model("Usuario", usuarioSchema);