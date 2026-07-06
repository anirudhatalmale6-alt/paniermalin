const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(401).json({ error: "Utilisateur introuvable" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Acces refuse" });
  }
  next();
}

function checkPremiumOrLimit(req, res, next) {
  const user = req.user;
  if (user.isPremium) return next();

  const now = new Date();
  const resetAt = user.comparisonsResetAt ? new Date(user.comparisonsResetAt) : null;
  if (!resetAt || now > resetAt) {
    user.comparisonsUsedThisMonth = 0;
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    user.comparisonsResetAt = nextMonth;
    user.save();
  }

  if (user.comparisonsUsedThisMonth >= 10) {
    return res.status(403).json({
      error: "Limite atteinte",
      message: "Vous avez utilise vos 10 comparaisons gratuites ce mois-ci. Passez Premium pour des comparaisons illimitees.",
      remaining: 0,
    });
  }

  req.comparisonsRemaining = 10 - user.comparisonsUsedThisMonth;
  next();
}

module.exports = { authenticate, requireAdmin, checkPremiumOrLimit };
