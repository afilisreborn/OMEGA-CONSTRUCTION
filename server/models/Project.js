import mongoose from 'mongoose';

const requiredMaterialSchema = new mongoose.Schema(
  {
    material: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
      required: true,
    },
    quantityRequired: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Project code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Infrastructure Development',
        'Building Construction',
        'Road & Highway',
        'Bridge & Flyover',
        'Industrial Facility',
      ],
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    expectedCompletionDate: {
      type: Date,
      required: true,
    },
    budget: {
      type: Number,
      required: true,
      min: [0, 'Budget cannot be negative'],
    },
    projectManager: {
      type: String,
      required: [true, 'Project manager is required'],
      trim: true,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Planned', 'Ongoing', 'On Hold', 'Completed'],
      default: 'Ongoing',
      index: true,
    },
    requiredMaterials: {
      type: [requiredMaterialSchema],
      default: [],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '/images/projects/default-project.svg',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', location: 'text', description: 'text' });

export default mongoose.model('Project', projectSchema);
