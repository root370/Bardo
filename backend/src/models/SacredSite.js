import mongoose from 'mongoose';

const trilingualNameSchema = new mongoose.Schema({
  tibetan: { type: String, required: true },
  chinese: { type: String, required: true },
  english: { type: String, required: true }
}, { _id: false });

const cinemaEntrySchema = new mongoose.Schema({
  title: { type: String, required: true },
  year: { type: String, required: true },
  director: String,
  type: {
    type: String,
    enum: ['documentary', 'fiction', 'experimental'],
    required: true
  },
  note: String
}, { _id: false });

const artifactSchema = new mongoose.Schema({
  id: { type: String, required: true },
  code: { type: String, required: true },
  name: { type: trilingualNameSchema, required: true },
  type: {
    type: String,
    enum: ['expedition', 'artifact', 'ritual-kit'],
    required: true
  },
  tagline: { type: String, required: true },
  description: { type: String, required: true }
}, { _id: false });

const sacredSiteSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: trilingualNameSchema,
    required: true
  },
  subtitle: { type: String, required: true },
  coordinates: {
    type: [Number],
    required: true,
    validate: {
      validator: function(v) {
        return v.length === 2;
      },
      message: 'Coordinates must be [latitude, longitude]'
    }
  },
  coordinates_display: { type: String, required: true },
  altitude: { type: String, required: true },
  myth: { type: String, required: true },
  art: { type: String, required: true },
  ritual: { type: String, required: true },
  energy: { type: String, required: true },
  timeline: { type: [String], default: [] },
  cinema: { type: [cinemaEntrySchema], default: [] },
  artifacts: { type: [artifactSchema], default: [] }
}, {
  timestamps: true
});

// 索引优化
sacredSiteSchema.index({ 'name.chinese': 1 });
sacredSiteSchema.index({ 'name.english': 1 });

export default mongoose.model('SacredSite', sacredSiteSchema);
