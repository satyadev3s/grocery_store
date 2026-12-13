
const mongoose = require("mongoose");

const categories_enum = ["fruits", "vegetables", "food grains"];
const units_enum = ["500gms", "1Kg", "3Kg", "5Kg"];

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price:{
        type: Number,
        required: true
    },
    desc: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: categories_enum,
        required: true
    },
    units: {
        type: String,
        enum: units_enum,
        required: true
    },
    image: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Products", productSchema);
