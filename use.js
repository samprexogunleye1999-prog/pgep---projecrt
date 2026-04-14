const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    id: String,
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    status: { type: String, default: "Pending" }
});

module.exports = mongoose.model("User", userSchema);