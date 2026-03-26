const mongoose = require("mongoose");

const certificationsSchema = new mongoose.Schema({
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    certificationName: { type: String, required: true },
    issuingOrganization: { type: String, required: true },
    issueDate: { type: Date, required: true },
    expirationDate: { type: Date, required: false },
    doesNotExpire: { type: Boolean, default: false },
    credentialId: { type: String, required: false },
    credentialUrl: { type: String, required: false }
}, { timestamps: true });

module.exports = mongoose.model("Certifications", certificationsSchema);
