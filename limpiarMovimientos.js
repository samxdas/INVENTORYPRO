import mongoose from "mongoose";
import "dotenv/config";

async function limpiarColeccion() {
    try {
        await mongoose.connect(process.env.SECRET_MONGO);
        console.log("✅ Conectado a MongoDB");
        
        await mongoose.connection.db.collection("movimientos").drop();
        console.log("✅ Colección 'movimientos' eliminada completamente");
        
        mongoose.connection.close();
    } catch (error) {
        if (error.message.includes("ns not found")) {
            console.log("⚠️ La colección 'movimientos' no existe o ya está vacía");
        } else {
            console.log("❌ Error:", error.message);
        }
        mongoose.connection.close();
    }
}

limpiarColeccion();