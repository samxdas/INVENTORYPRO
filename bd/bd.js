import mongoose from "mongoose";
import 'dotenv/config'

export async function conectarBD() {
    try {
        await mongoose.connect(process.env.SECRET_MONGO);
        console.log("✅ Conexión establecida con Atlas - BD: inventorypro");
    } catch (err) {
        console.log("❌ ERROR " + err);
    }
}
