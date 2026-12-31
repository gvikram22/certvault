
import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    holder: {
      type: String,
      required: true,
      trim: true,
    },

    issuer: {
      type: String,
      trim: true,
      default: '',
    },

    issued: {
      type: Date,
      default: null,
    },

    expires: {
      type: Date,
      default: null,
    },

    fileUrl: {
      type: String,
      default: '',
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Certificate = mongoose.model('Certificate', certificateSchema);

export default Certificate;
