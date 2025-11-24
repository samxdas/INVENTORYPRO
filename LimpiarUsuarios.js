import mongoose from "mongoose";
import "dotenv/config";

async function limpiarColeccion() {
    try {
        await mongoose.connect(process.env.SECRET_MONGO);
        console.log("✅ Conectado a MongoDB");
        
        await mongoose.connection.db.collection("usuarios").drop();
        console.log("✅ Colección 'usuarios' eliminada completamente");
        console.log("📝 Ahora puedes ejecutar: npm run crearAdmin");
        
        mongoose.connection.close();
    } catch (error) {
        if (error.message.includes("ns not found")) {
            console.log("⚠️ La colección 'usuarios' no existe o ya está vacía");
        } else {
            console.log("❌ Error:", error.message);
        }
        mongoose.connection.close();
    }
}

limpiarColeccion();