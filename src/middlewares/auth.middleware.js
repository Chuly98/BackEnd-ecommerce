import User from "../dao/model/User.js";

// Middleware para verificar autenticación y agregar userId a la sesión
export const requireAuthentication = async (req, res, next) => {
    try {
        if (!req.session.email) {
            return res.status(401).json({ success: false, message: "No autenticado" });
        }

        // Buscar el usuario y agregar su ID a la sesión si no existe
        if (!req.session.userId) {
            const user = await User.findOne({ email: req.session.email });
            if (!user) {
                return res.status(401).json({ success: false, message: "Usuario no encontrado" });
            }
            req.session.userId = user._id;
        }

        next();
    } catch (error) {
        console.error("Error en middleware de autenticación:", error);
        res.status(500).json({ success: false, message: "Error de autenticación" });
    }
};

// Middleware para vistas (redirige en lugar de devolver JSON)
export const requireAuthenticationView = async (req, res, next) => {
    try {
        if (!req.session.email) {
            return res.redirect("/login");
        }

        // Buscar el usuario y agregar su ID a la sesión si no existe
        if (!req.session.userId) {
            const user = await User.findOne({ email: req.session.email });
            if (!user) {
                return res.redirect("/login");
            }
            req.session.userId = user._id;
        }

        next();
    } catch (error) {
        console.error("Error en middleware de autenticación:", error);
        res.redirect("/login");
    }
};
