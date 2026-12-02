const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const registrar = async (req, res, next) => {
    try {
        const { nombre, email, password, rol } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Nombre, email y password son obligatorios.',
            });
        }

        const rolAsignado = rol === 'ADMIN' ? 'ADMIN' : 'CLIENTE';
        const passwordHash = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
            [nombre.trim(), email.trim().toLowerCase(), passwordHash, rolAsignado]
        );

        return res.status(201).json({
            ok: true,
            mensaje: 'Usuario registrado correctamente.',
            data: {
                id: result.insertId,
                nombre: nombre.trim(),
                email: email.trim().toLowerCase(),
                rol: rolAsignado,
            },
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Email y password son obligatorios.',
            });
        }

        const [rows] = await pool.query(
            'SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = ?',
            [email.trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                ok: false,
                mensaje: 'Credenciales inválidas.',
            });
        }

        const usuario = rows[0];
        const passwordValido = await bcrypt.compare(password, usuario.password_hash);

        if (!passwordValido) {
            return res.status(401).json({
                ok: false,
                mensaje: 'Credenciales inválidas.',
            });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
        );

        return res.json({
            ok: true,
            mensaje: 'Autenticación exitosa.',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { registrar, login };