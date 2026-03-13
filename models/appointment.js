const mongoose = require('mongoose')
const appointmentSchema = mongoose.Schema({
    nameAppointment: { type: String, require: true },
    stateAppointment: { type: String, require: true, default: "PENDING"},
    dateStart: { type: String, require: true },
    descriptionAppointment: { type: String, require: true },
    appointment_user: {type:String}, 
    linkAppointment:{type:String}
})

module.exports = mongoose.model("Appointment", appointmentSchema);