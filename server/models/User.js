const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    address: { type: String },
    avatar: { type: String, default: '' },
    role: { type: String, default: 'customer', enum: ['customer', 'admin'] },
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function () {
    if (this.isModified('email')) {
        this.email = this.email.trim().toLowerCase();
    }
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
