const express = require('express');
const modelAppointment = require('../models/appointment');
const modelUser = require('../models/user');
const pool = require('../db');

/* CRUD*/

/*Crear un usuario */
const createAppointment = async (req, res) => {
  try {

    const {
      nameAppointment,
      stateAppointment,
      dateStart,
      descriptionAppointment,
      appointment_user,
      linkAppointment
    } = req.body;

    const { rows } = await pool.query(
      `INSERT INTO appointments
      (name_appointment, state_appointment, date_start, description_appointment, appointment_user, link_appointment)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *`,
      [
        nameAppointment,
        stateAppointment,
        dateStart,
        descriptionAppointment,
        appointment_user,
        linkAppointment
      ]
    );

    res.status(201).json(rows[0]);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/*Listar todos los proyectos */
const getAppointments = async (req, res)=>{
  try {

    const result = await pool.query("SELECT * FROM appointments")

    res.json(result.rows)

  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

/*Obtener un proyecto en especifico */
const getAppointment = async (req, res) => {
  const id = req.params.id;

  try {
  
      const result = await pool.query(
        "SELECT * FROM appointments WHERE id = $1",
        [id]
      );
  
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Appointment not found" });
      }
  
      res.status(200).json(result.rows[0]);
  
    } catch (error) {
      res.status(500).json({ message: error.message });
  }
}
 
/*Actualizar un proyecto */
const updateAppointment = async (req,res)=>{
  const { id } = req.params;
  const {
    nameAppointment,
    stateAppointment,
    dateStart,
    descriptionAppointment,
    appointment_user,
    linkAppointment
  } = req.body;

  try {

    const result = await pool.query(
      `UPDATE appointments
       SET name_appointment=$1,
           state_appointment=$2,
           date_start=$3,
           description_appointment=$4,
           appointment_user=$5,
           link_appointment=$6
       WHERE id=$7
       RETURNING *`,
      [
        nameAppointment,
        stateAppointment,
        dateStart,
        descriptionAppointment,
        appointment_user,
        linkAppointment,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

/*Eliminar un usuario en especifico */
const removeAppointment = async (req, res) => {
  try {

    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM appointments WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(204).json();

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const removeAppointmentByName = async (req, res) => {
  try {

    const {
      nameAppointment,
    } = req.body;

    const result = await pool.query(
      "DELETE FROM appointments WHERE name_appointment = $1 RETURNING *",
      [nameAppointment]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(204).json();

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//Metodos Adicionales

//Adicional al crud
//Listar todos los proyectos que tengan un cierto estado
const getAppointmentsByState = async (req, res) => {
  const stateAppointment = req.params.state;
 
  try {

    const result = await pool.query(
      "SELECT * FROM appointments WHERE state_appointment = $1",
      [stateAppointment]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointment,
  removeAppointment,
  removeAppointmentByName,
  getAppointment,
  getAppointmentsByState
}