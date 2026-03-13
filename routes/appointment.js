const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointment")

/* http://localhost:3000/api/v1/appointments/new-appointment */
router.post("/new-appointment", appointmentController.createAppointment);

/* http://localhost:3000/api/v1/appointments */
router.get("/", appointmentController.getAppointments);

/* http://localhost:3000/api/v1/appointments/1 */
router.delete("/:id", appointmentController.removeAppointment);

/* http://localhost:3000/api/v1/appointments/remove-by-name/name */
router.delete("/:name", appointmentController.removeAppointmentByName);

/* http://localhost:3000/api/v1/appointments/update-appointment/1 */
router.put("/update-appointment/:id", appointmentController.updateAppointment);

/* http://localhost:3000/api/v1/appointments/1 */
router.get("/:id", appointmentController.getAppointment);

//URL'S Adicionales

/* http://localhost:3000/api/v1/appointments/search-appointment/state/APPROVED */
router.get("/search-appointment/state/:state",appointmentController.getAppointmentsByState);

module.exports = router;