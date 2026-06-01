const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || 'mongodb://mongo:27017/time-tracking');

// Modèles
const UserSchema = new mongoose.Schema({
  username: String,
  password: String,
  role: { type: String, enum: ['admin', 'employee'], default: 'employee' }
});

const PunchSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  username: String,
  type: { type: String, enum: ['check-in', 'check-out'] },
  timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Punch = mongoose.model('Punch', PunchSchema);

// Middleware auth
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Accès refusé' });
  
  try {
    const decoded = jwt.verify(token, 'secret_key');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalide' });
  }
};

// Routes
app.post('/api/register', async (req, res) => {
  const { username, password, role } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hashed, role });
  res.json({ message: 'Utilisateur créé' });
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }
  const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, 'secret_key');
  res.json({ token, role: user.role, username: user.username });
});

app.post('/api/punch', auth, async (req, res) => {
  const punch = await Punch.create({
    userId: req.user.id,
    username: req.user.username,
    type: req.body.type
  });
  res.json(punch);
});

app.get('/api/history', auth, async (req, res) => {
  const history = await Punch.find({ userId: req.user.id }).sort({ timestamp: -1 });
  res.json(history);
});

app.get('/api/all-punches', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const punches = await Punch.find().sort({ timestamp: -1 });
  res.json(punches);
});

app.listen(5000, () => console.log('Backend sur http://localhost:5000'));