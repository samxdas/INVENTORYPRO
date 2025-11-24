import mongoose from "mongoose";
import bcrypt from "bcrypt";
import "dotenv/config";

const conectar = async () => {
    try {
        await mongoose.connect(process.env.SECRET_MONGO);
        console.log("✅ Conectado a MongoDB");
    } catch (error) {
        console.log("❌ Error al conectar:", error);
        process.exit(1);
    }
};

const usuarioSchema = new mongoose.Schema({
    nombre: String,
    usuario: String,
    password: String,
    rol: String,
    foto: String
});

const Usuario = mongoose.model("Usuario", usuarioSchema);

const crearAdmin = async () => {
    try {
        // Verificar si ya existe un admin
        const adminExistente = await Usuario.findOne({ rol: "admin" });
        
        if (adminExistente) {
            console.log("⚠️ Ya existe un administrador en la base de datos");
            console.log("👤 Usuario:", adminExistente.usuario);
            mongoose.connection.close();
            return;
        }
        
        // Crear el único administrador
        const passwordAdmin = await bcrypt.hash("Ls963527wiz", 10);
        const admin = new Usuario({
            nombre: "Sam Wiz",
            usuario: "sam_admin",
            password: passwordAdmin,
            rol: "admin",
            foto: null
        });
        
        await admin.save();
        console.log("╔════════════════════════════════════════╗");
        console.log("║  ✅ ADMINISTRADOR CREADO EXITOSAMENTE  ║");
        console.log("╚════════════════════════════════════════╝");
        console.log("👤 Nombre: Sam Wiz");
        console.log("🔑 Usuario: sam_admin");
        console.log("🔒 Contraseña: Ls963527wiz");
        console.log("👑 Rol: admin");
        console.log("════════════════════════════════════════");
        
        mongoose.connection.close();
    } catch (error) {
        console.log("❌ Error:", error);
        mongoose.connection.close();
    }
};

conectar().then(() => {
    crearAdmin();
});
