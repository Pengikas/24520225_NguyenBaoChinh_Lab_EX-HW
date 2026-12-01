import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  bio: { type: String, required: true },
  vibe: { type: String, required: true },
  imageUrl: { type: String, required: true },
});

export const Profile = mongoose.model('Profile', profileSchema);
