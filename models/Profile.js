const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        height: {
            type: Number, // in cm
            min: 50,
            max: 250,
        },
        weight: {
            type: Number, // in kg
            min: 10,
            max: 300,
        },
        gender: {
            type: String,
            enum: ['men', 'women', 'children'],
        },
        bodyType: {
            type: String,
            enum: ['slim', 'athletic', 'regular', 'plus', 'petite', ''],
            default: '',
        },
        age: {
            type: Number,
            min: 0,
            max: 120,
        },
        photoUrl: {
            type: String,
            default: '',
        },
        photoPublicId: {
            type: String,
            default: '',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
