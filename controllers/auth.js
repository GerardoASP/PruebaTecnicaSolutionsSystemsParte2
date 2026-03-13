const bcrypt = require("bcryptjs");
const User = require("../models/user");
const jwt = require("../utils/jwt");
const pool = require('../db');

//registro de un usuario nuevo en el sistema
const register = async (req, res) => {
  const {
    firstname,
    lastname,
    email,
    password,
    document_type,
    document,
    rol,
    active
  } = req.body;

  if (!email) return res.status(400).send({ msg: "El email es requerido" });
  if (!password) return res.status(400).send({ msg: "La contraseña es requerida" });
  if (!document) return res.status(400).send({ msg: "El documento es requerido" });

  try {

    // Encriptar contraseña
    const salt = bcrypt.genSaltSync(10);
    const hashPassword = bcrypt.hashSync(password, salt);

    // Generar código de verificación
    const generateRandomCode = () =>
      Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000;

    const verifyCode = generateRandomCode();

    const result = await pool.query(
      `INSERT INTO users
      (firstname, lastname, document_type, document, email, password, rol, active, verify_code)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        firstname,
        lastname,
        document_type,
        document,
        email.toLowerCase(),
        hashPassword,
        rol,
        true,
        verifyCode
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    res.status(400).send({
      msg: "Error al crear el usuario",
      error: error.message
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {

    if (!password) {
      throw new Error("La contraseña es obligatoria");
    }

    if (!email) {
      throw new Error("El email es obligatorio");
    }

    const emailLowerCase = email.toLowerCase();

    // Buscar usuario en PostgreSQL
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [emailLowerCase]
    );

    if (result.rows.length === 0) {
      throw new Error("El usuario no existe");
    }

    const userStore = result.rows[0];

    // Comparar contraseña
    const check = await bcrypt.compare(password, userStore.password);

    if (!check) {
      throw new Error("Contraseña incorrecta");
    }

    if (!userStore.active) {
      throw new Error("Usuario no autorizado o no activo");
    }

    res.status(200).send({
      access: jwt.createAccessToken(userStore),
      refresh: jwt.createRefreshToken(userStore),
      verifyCodeI: userStore.verify_code
    });

  } catch (error) {
    res.status(400).send({ msg: error.message });
  }
};

async function refreshAccessToken(req, res) {
  const { token } = req.body;

  if (!token) {
    return res.status(401).send({ msg: "Token requerido" });
  }

  try {

    const { user_id } = jwt.decoded(token);

    // Buscar usuario en PostgreSQL
    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send({ msg: "Usert not found" });
    }

    const userStorage = result.rows[0];

    // Crear nuevo access token
    const accessToken = jwt.createAccessToken(userStorage);

    return res.status(200).send({ accessToken });

  } catch (error) {
    console.error("Error del servidor:", error);
    return res.status(500).send({ msg: "Error del servidor" });
  }
};

module.exports = {
    register,
    login,
    refreshAccessToken
};