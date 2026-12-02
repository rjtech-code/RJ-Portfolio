import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['Planning', 'In Progress', 'Review', 'Completed', 'On Hold'];

// Admin-managed client projects; public visibility is controlled by explicit flags.
const projectSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', default: null },
    clientName: { type: String, trim: true, default: '' },
    status: { type: String, enum: PROJECT_STATUSES, default: 'Planning' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    startDate: { type: Date, default: null },
    deadline: { type: Date, default: null },
    budget: { type: Number, min: 0, default: null },
    serviceType: { type: String, trim: true, default: 'website-development', maxlength: 80 },
    projectType: { type: String, trim: true, default: 'Website', maxlength: 80 },
    previewImage: { type: String, trim: true, default: '', maxlength: 1000 },
    liveUrl: { type: String, trim: true, default: '', maxlength: 500 },
    description: { type: String, trim: true, default: '', maxlength: 3000 },
    publishToWebsite: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: false },
    notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
