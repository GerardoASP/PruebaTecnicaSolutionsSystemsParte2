const express = require('express');
const modelUser = require('../models/user');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const pool = require('../db');

/* CRUD*/

/*Crear un usuario */
const createUser = async (req, res) => {
    try {
        const {
            firstname,
            lastname,
            document_type,
            document,
            active,
            email,
            password,
        } = req.body;

        // Hash de contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generar código de verificación
        const generateRandomCode = () =>
            Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000;

        const verifyCode = generateRandomCode();

        const result = await pool.query(
            `INSERT INTO users
            (firstname, lastname, document_type, document, active, email, password, rol, verify_code)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            RETURNING *`,
            [
                firstname,
                lastname,
                document_type,
                document,
                active,
                email,
                hashedPassword,
                rol,
                verifyCode
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

/*Listar todos los usuarios */
const getUsers = async (req, res) => {
  try {

    const result = await pool.query("SELECT * FROM users")

    res.json(result.rows)

  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

/*Obtener un usuario en especifico */
const getUser = async (req, res) => {
  const id = req.params.id;

  try {

    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

/*Obtener un usuario en especifico por el email */
const getUserByEmail = async (req, res) => {
  const email = req.params.email;
 
  try {

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
 
/*Actualizar un usuario */
const updateUser = async (req, res) => {
  const { id } = req.params;

  const {
    firstname,
    lastname,
    document_type,
    document,
    active,
    email,
    password,
    rol
  } = req.body;

  // Hash de contraseña
  const hashedPassword = await bcrypt.hash(password, 10);

  try {

    const result = await pool.query(
      `UPDATE users
       SET firstname=$1,
           lastname=$2,
           document_type=$3,
           document=$4,
           active=$5,
           email=$6,
           password=$7,
           rol=$8
       WHERE id=$9
       RETURNING *`,
      [
        firstname,
        lastname,
        document_type,
        document,
        active,
        email,
        hashedPassword,
        rol,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/*Eliminar un usuario en especifico */
const removeUser = async (req, res) => {
  try {

    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(204).json();

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Listar los proyectos de un usuario
const getAppointmentsOfUser = async (req, res) => {
  const verifyCode = req.params.verifyCode;

  try {

    // Buscar usuario por verify_code
    const userResult = await pool.query(
      "SELECT id FROM users WHERE verify_code = $1",
      [verifyCode]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const userId = userResult.rows[0].id;

    // Buscar citas del usuario
    const appointmentsResult = await pool.query(
      "SELECT * FROM appointments WHERE appointment_user = $1",
      [userId]
    );

    res.status(200).json(appointmentsResult.rows);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/*Obtener un usuario en especifico por el codigo de verificacion*/
const getUserByVerifyCode = async (req, res) => {
  const importantCode = req.params.verifyCode;
 
  try {

    const result = await pool.query(
      "SELECT * FROM users WHERE verify_code = $1",
      [importantCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
  createUser,
  getUsers,
  updateUser,
  removeUser,
  getUser,
  getUserByEmail,
  getAppointmentsOfUser,
  getUserByVerifyCode,
}