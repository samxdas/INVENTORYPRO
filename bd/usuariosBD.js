import Usuario from "../models/Usuario.js";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";

// Crear nuevo usuario
export async function crearUsuario(datos) {
    try {
        const passwordHash = await bcrypt.hash(datos.password, 10);
        
        const nuevoUsuario = new Usuario({
            nombre: datos.nombre,
            usuario: datos.usuario,
            password: passwordHash,
            rol: datos.rol || "usuario",
            foto: datos.foto || null
        });
        
        await nuevoUsuario.save();
        console.log("✅ Usuario creado:", datos.usuario);
    } catch (error) {
        console.log("❌ Error al crear usuario:", error);
        throw error;
    }
}

// Buscar usuario por nombre de usuario
export async function buscarPorUsuario(usuario) {
    try {
        const usuarioEncontrado = await Usuario.findOne({ usuario: usuario });
        return usuarioEncontrado;
    } catch (error) {
        console.log("❌ Error al buscar usuario:", error);
        return null;
    }
}

// Buscar usuario por ID
export async function buscarUsuarioPorId(id) {
    try {
        const usuario = await Usuario.findById(id);
        return usuario;
    } catch (error) {
        console.log("❌ Error al buscar usuario:", error);
        return null;
    }
}

// Verificar contraseña
export async function verificarPassword(passwordIngresada, passwordHash) {
    return await bcrypt.compare(passwordIngresada, passwordHash);
}

// Editar perfil de usuario
export async function editarPerfil(datos) {
    try {
        const datosActualizar = {
            nombre: datos.nombre,
            usuario: datos.usuario
        };
        
        // Si hay nueva foto, agregarla
        if (datos.foto) {
            datosActualizar.foto = datos.foto;
        }
        
        // Si hay nueva contraseña, encriptarla
        if (datos.password && datos.password.trim() !== "") {
            datosActualizar.password = await bcrypt.hash(datos.password, 10);
        }
        
        const resultado = await Usuario.findByIdAndUpdate(datos.id, datosActualizar, { new: true });
        console.log("🔄 Usuario actualizado:", resultado);
        return resultado;
    } catch (error) {
        console.log("❌ Error al editar perfil:", error);
        throw error;
    }
}

// Borrar usuario y su foto
export async function borrarUsuario(id) {
    try {
        const usuario = await Usuario.findById(id);
        
        // Si tiene foto, borrarla del servidor
        if (usuario.foto) {
            const rutaFoto = path.join(process.cwd(), "uploads", usuario.foto);
            if (fs.existsSync(rutaFoto)) {
                fs.unlinkSync(rutaFoto);
            }
        }
        
        await Usuario.findByIdAndDelete(id);
        console.log("🗑️ Usuario eliminado");
    } catch (error) {
        console.log("❌ Error al borrar usuario:", error);
        throw error;
    }
}

// Borrar foto anterior
export function borrarFotoAnterior(nombreFoto) {
    try {
        if (nombreFoto) {
            const rutaFoto = path.join(process.cwd(), "uploads", nombreFoto);
            if (fs.existsSync(rutaFoto)) {
                fs.unlinkSync(rutaFoto);
                console.log("🗑️ Foto anterior eliminada");
            }
        }
    } catch (error) {
        console.log("❌ Error al borrar foto:", error);
    }
}

// Mostrar todos los usuarios
export async function mostrarUsuarios() {
    try {
        const usuarios = await Usuario.find();
        return usuarios;
    } catch (error) {
        console.log("❌ Error al mostrar usuarios:", error);
        throw error;
    }
}
