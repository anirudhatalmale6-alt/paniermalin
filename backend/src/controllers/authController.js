const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Op } = require("sequelize");
const User = require("../models/User");

function generateToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email et mot de passe requis" });
    if (password.length < 6) return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caracteres" });

    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) return res.status(400).json({ error: "Cet email est deja utilise" });

    const user = await User.create({ email: email.toLowerCase(), password, firstName, lastName });
    const token = generateToken(user);

    res.status(201).json({ user, token });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email et mot de passe requis" });

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    const token = generateToken(user);
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { googleId, email, firstName, lastName, avatar } = req.body;
    if (!googleId || !email) return res.status(400).json({ error: "Donnees Google manquantes" });

    let user = await User.findOne({ where: { [Op.or]: [{ googleId }, { email: email.toLowerCase() }] } });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        if (avatar && !user.avatar) user.avatar = avatar;
        await user.save();
      }
    } else {
      user = await User.create({ email: email.toLowerCase(), googleId, firstName, lastName, avatar });
    }

    const token = generateToken(user);
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email requis" });

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) return res.json({ message: "Si cet email existe, un lien de reinitialisation a ete envoye" });

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + 3600000);
    await user.save();

    // TODO: Send email with resetToken
    res.json({ message: "Si cet email existe, un lien de reinitialisation a ete envoye", resetToken });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: "Token et mot de passe requis" });
    if (password.length < 6) return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caracteres" });

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      where: { resetToken: hashedToken, resetTokenExpires: { [Op.gt]: new Date() } },
    });

    if (!user) return res.status(400).json({ error: "Token invalide ou expire" });

    user.password = password;
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();

    const newToken = generateToken(user);
    res.json({ user, token: newToken });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getProfile = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, defaultLat, defaultLng, defaultRadius } = req.body;
    const user = req.user;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (defaultLat !== undefined) user.defaultLat = defaultLat;
    if (defaultLng !== undefined) user.defaultLng = defaultLng;
    if (defaultRadius !== undefined) user.defaultRadius = defaultRadius;

    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
