import express from "express";
import session from "express-session";
import path from "path";
import "dotenv/config";
import rutas from "./rutas/rutas.js";
import { conectarBD } from "./bd/bd.js";

// Conectar a la base de datos
async function conexionBD() {
    await conectarBD();
}

conexionBD();

const app = express();

// Servir archivos estáticos
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));
app.use(express.static(path.join(path.resolve(), "public")));

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SECRET_SESION,
    name: process.env.NOMBRE_COOKIE,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        path: "/",
        maxAge: 1000 * 60 * 60 * 24 // 24 horas
    }
}));

// Middleware para pasar datos de sesión a las vistas
app.use((req, res, next) => {
    res.locals.req = req;
    next();
});

app.set("view engine", "ejs");
app.use("/", rutas);

// Ruta 404
app.use((req, res, next) => {
    res.status(404).render("error");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
    console.log("╔═══════════════════════════════════════╗");
    console.log("║     🚀 INVENTORYPRO INICIADO         ║");
    console.log("╚═══════════════════════════════════════╝");
    console.log("🌐 SERVIDOR EN http://localhost:" + PORT);
    console.log("⏰ Fecha: " + new Date().toLocaleString('es-MX'));
    console.log("═══════════════════════════════════════");
});
