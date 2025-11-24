import { Router } from "express";
import { crearUsuario, buscarPorUsuario, verificarPassword, buscarUsuarioPorId, editarPerfil, borrarUsuario, borrarFotoAnterior, mostrarUsuarios } from "../bd/usuariosBD.js";
import { productoNuevo, mostrarProductos, buscarProductoId, editarProducto, borrarProducto, buscarProductos, productosStockBajo } from "../bd/productosBD.js";
import { registrarMovimiento, mostrarMovimientos, movimientosPorProducto, limpiarHistorial } from "../bd/movimientosBD.js";
import subirFoto from "../middlewares/subirFoto.js";

const router = Router();

// ============= MIDDLEWARES DE AUTENTICACIÓN =============

// Verificar si hay sesión activa
function verificarSesion(req, res, next) {
    if (req.session.usuario) {
        next();
    } else {
        res.redirect("/login");
    }
}

// Verificar si es administrador
function verificarAdmin(req, res, next) {
    if (req.session.usuario && req.session.usuario.rol === "admin") {
        next();
    } else {
        res.send("❌ Acceso denegado. Solo administradores.");
    }
}

// ============= RUTAS PÚBLICAS =============

// Landing Page (Página de presentación principal)
router.get("/", (req, res) => {
    res.render("landing");
});

// Quiénes Somos
router.get("/quienes-somos", (req, res) => {
    res.render("quienes-somos");
});

// ============= RUTAS DE AUTENTICACIÓN =============

// Mostrar formulario de login
router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

// Procesar login
router.post("/login", async (req, res) => {
    const { usuario, password } = req.body;
    
    const usuarioEncontrado = await buscarPorUsuario(usuario);
    
    if (!usuarioEncontrado) {
        return res.render("login", { error: "Usuario no encontrado" });
    }
    
    const passwordCorrecta = await verificarPassword(password, usuarioEncontrado.password);
    
    if (!passwordCorrecta) {
        return res.render("login", { error: "Contraseña incorrecta" });
    }
    
    // Guardar datos en sesión
    req.session.usuario = {
        id: usuarioEncontrado._id,
        nombre: usuarioEncontrado.nombre,
        usuario: usuarioEncontrado.usuario,
        rol: usuarioEncontrado.rol
    };
    
    res.redirect("/dashboard");
});

// Mostrar formulario de registro
router.get("/registro", (req, res) => {
    res.render("registro", { error: null });
});

// Procesar registro
router.post("/registro", async (req, res) => {
    try {
        // Verificar si el usuario ya existe
        const usuarioExiste = await buscarPorUsuario(req.body.usuario);
        
        if (usuarioExiste) {
            return res.render("registro", { error: "El usuario ya existe" });
        }
        
        await crearUsuario(req.body);
        res.redirect("/login");
    } catch (error) {
        res.render("registro", { error: "Error al crear usuario" });
    }
});

// Cerrar sesión
router.get("/cerrarSesion", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.send("Error al cerrar sesión");
        }
        res.clearCookie(process.env.NOMBRE_COOKIE, { path: "/" });
        res.redirect("/");
    });
});

// ============= RUTAS PRINCIPALES (REQUIEREN SESIÓN) =============

// Dashboard principal (después de login)
router.get("/dashboard", verificarSesion, async (req, res) => {
    const productosMongo = await mostrarProductos();
    const productosStockBajoMongo = await productosStockBajo();
    const movimientosRecientes = await mostrarMovimientos();
    
    res.render("dashboard", {
        productosMongo,
        productosStockBajo: productosStockBajoMongo,
        movimientosRecientes: movimientosRecientes.slice(0, 5),
        todasLosProductos: productosMongo,
        termino: ""
    });
});

// ============= RUTAS DE PRODUCTOS =============

// Ver todos los productos
router.get("/productos", verificarSesion, async (req, res) => {
    const productosMongo = await mostrarProductos();
    res.render("productos", { productosMongo });
});

// Buscar productos
router.post("/buscarProductos", verificarSesion, async (req, res) => {
    const termino = req.body.buscar || "";
    
    if (termino.trim() === "") {
        return res.redirect("/productos");
    }
    
    const productosMongo = await buscarProductos(termino);
    
    res.render("productos", {
        productosMongo,
        termino
    });
});

// Solo administradores pueden agregar productos
router.get("/nuevoProducto", verificarAdmin, (req, res) => {
    res.render("nuevoProducto");
});

router.post("/nuevoProducto", verificarAdmin, async (req, res) => {
    try {
        await productoNuevo(req.body);
        res.redirect("/productos");
    } catch (error) {
        res.send("Error al crear producto: " + error.message);
    }
});

// Solo administradores pueden editar productos
router.get("/editarProducto/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    const productoMongo = await buscarProductoId(id);
    res.render("editarProducto", { productoMongo });
});

router.post("/editarProducto", verificarAdmin, async (req, res) => {
    try {
        await editarProducto(req.body);
        res.redirect("/productos");
    } catch (error) {
        res.send("Error al editar producto: " + error.message);
    }
});

// Solo administradores pueden borrar productos
router.get("/borrarProducto/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    await borrarProducto(id);
    res.redirect("/productos");
});

// ============= RUTAS DE MOVIMIENTOS (SOLO ADMIN) =============

// Ver historial de movimientos
router.get("/movimientos", verificarAdmin, async (req, res) => {
    const movimientosMongo = await mostrarMovimientos();
    res.render("movimientos", { movimientosMongo });
});

// Formulario para nuevo movimiento
router.get("/nuevoMovimiento", verificarAdmin, async (req, res) => {
    const productosMongo = await mostrarProductos();
    res.render("nuevoMovimiento", { productosMongo });
});

// Registrar nuevo movimiento
// Registrar nuevo movimiento
router.post("/registrarMovimiento", verificarAdmin, async (req, res) => {
    try {
        const datos = {
            tipo: req.body.tipo,
            producto_id: req.body.producto_id,
            cantidad: parseInt(req.body.cantidad),
            descripcion: req.body.descripcion || "",
            realizadoPor: req.session.usuario.id
        };
        
        await registrarMovimiento(datos);
        res.redirect("/movimientos");
    } catch (error) {
        res.send("❌ Error al registrar movimiento: " + error.message);
    }
});

// Limpiar historial de movimientos
router.get("/limpiarHistorial", verificarAdmin, async (req, res) => {
    await limpiarHistorial();
    res.redirect("/movimientos");
});

// ============= RUTAS DE PERFIL (REQUIEREN SESIÓN) =============

// Ver mi perfil
router.get("/miPerfil", verificarSesion, async (req, res) => {
    const usuario = await buscarUsuarioPorId(req.session.usuario.id);
    res.render("miPerfil", { usuario });
});

// Mostrar formulario de editar perfil
router.get("/editarPerfil", verificarSesion, async (req, res) => {
    const usuario = await buscarUsuarioPorId(req.session.usuario.id);
    res.render("editarPerfil", { usuario });
});

// Procesar edición de perfil
router.post("/editarPerfil", verificarSesion, subirFoto(), async (req, res) => {
    console.log("📄 Archivo recibido:", req.file);
    console.log("📝 Body recibido:", req.body);
    
    const datosActualizar = {
        id: req.body.id,
        nombre: req.body.nombre,
        usuario: req.body.usuario,
        password: req.body.password
    };
    
    // Si subió nueva foto
    if (req.file) {
        console.log("📷 Foto detectada:", req.file.filename);
        datosActualizar.foto = req.file.filename;
        
        // Borrar foto anterior si existe
        if (req.body.fotoAnterior) {
            console.log("🗑️ Borrando foto anterior:", req.body.fotoAnterior);
            borrarFotoAnterior(req.body.fotoAnterior);
        }
    } else {
        console.log("⚠️ No se detectó foto");
    }
    
    console.log("💾 Datos a guardar:", datosActualizar);
    
    await editarPerfil(datosActualizar);
    
    console.log("✅ Perfil actualizado en BD");
    
    req.session.usuario.nombre = datosActualizar.nombre;
    req.session.usuario.usuario = datosActualizar.usuario;
    await new Promise(resolve => setTimeout(resolve, 100));
    
    res.redirect("/miPerfil");
});

// Eliminar cuenta
router.get("/eliminarCuenta", verificarSesion, async (req, res) => {
    const usuarioId = req.session.usuario.id;
    
    // Si es admin, no permitir eliminación
    if (req.session.usuario.rol === "admin") {
        return res.send("❌ No puedes eliminar la cuenta de administrador. Es la única cuenta admin del sistema.");
    }
    
    // Borrar usuario (incluye foto)
    await borrarUsuario(usuarioId);
    
    // Destruir sesión
    req.session.destroy((err) => {
        if (err) {
            return res.send("Error al cerrar sesión");
        }
        res.clearCookie(process.env.NOMBRE_COOKIE, { path: "/" });
        res.redirect("/");
    });
});

// ============= RUTAS DE USUARIOS (SOLO ADMIN) =============

// Ver todos los usuarios
router.get("/usuarios", verificarAdmin, async (req, res) => {
    const usuariosMongo = await mostrarUsuarios();
    res.render("usuarios", { usuariosMongo });
});

export default router;