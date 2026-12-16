const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    rollNo: {
        type: Number,
        required: true,
        unique: true
    },
    course: {
        type: String,
        required: true
    },
    age: {
        type: Number
    }
});

module.exports = mongoose.model("Student", studentSchema);