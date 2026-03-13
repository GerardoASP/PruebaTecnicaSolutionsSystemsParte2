const mongoose = require('mongoose')
const userSchema = mongoose.Schema({
    firstname: { type: String, require: true },
    lastname: { type: String, require: true },
    document_type: { type: String },
    document: { type: String},
    active: { type: Boolean, require: true, default: false },
    email: { type: String, require: true, unique: true},
    password: { type: String, require: true },
    rol: { type: String, default:"user"},
    verifyCode: String,
})

module.exports = mongoose.model("User", userSchema);