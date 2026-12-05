const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  obj.id = obj._id ? obj._id.toString() : obj.id;
  return obj;
}

/**
 * Factory creating auth handlers backed by MongoDB when connected,
 * or the resilient in-memory store when MongoDB is unavailable.
 */
function createAuthController(getContext) {
  async function findUserByEmail(email, includePassword = false) {
    const normalized = String(email).toLowerCase().trim();
    const { isMongoConnected, inMemoryUsers } = getContext();

    if (isMongoConnected()) {
      const query = User.findOne({ email: normalized });
      return includePassword ? query.select('+password') : query;
    }
    return inMemoryUsers.find((u) => u.email.toLowerCase() === normalized) || null;
  }

  async function findUserById(id) {
    const { isMongoConnected, inMemoryUsers } = getContext();
    if (isMongoConnected()) {
      return User.findById(id).catch(() => null);
    }
    return inMemoryUsers.find((u) => u.id === id || u._id?.toString() === id) || null;
  }

  // POST /api/auth/signup
  async function signup(req, res) {
    try {
      const { name, email, password, phone, address } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and password are required.'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters.'
        });
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists.'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const { isMongoConnected, inMemoryUsers } = getContext();

      // New signups always default to Customer role
      const userPayload = {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: 'Customer',
        authProvider: 'local',
        phone: phone || '',
        address: address || { street: '', area: '', city: 'Bangalore', pincode: '' },
        isActive: true,
        lastLoginAt: new Date()
      };

      let createdUser;
      if (isMongoConnected()) {
        createdUser = await User.create(userPayload);
      } else {
        createdUser = {
          ...userPayload,
          id: `usr_${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        inMemoryUsers.unshift(createdUser);
      }

      const safeUser = sanitizeUser(createdUser);
      const token = signToken(safeUser);

      return res.status(201).json({
        success: true,
        token,
        user: safeUser
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  // POST /api/auth/login
  async function login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required.'
        });
      }

      const user = await findUserByEmail(email, true);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account has been deactivated. Contact support.'
        });
      }

      if (!user.password) {
        return res.status(400).json({
          success: false,
          message: 'This account uses Google Sign-In. Please click "Continue with Google".'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      const { isMongoConnected } = getContext();
      if (isMongoConnected()) {
        user.lastLoginAt = new Date();
        await user.save();
      } else {
        user.lastLoginAt = new Date().toISOString();
      }

      const safeUser = sanitizeUser(user);
      const token = signToken(safeUser);

      return res.json({
        success: true,
        token,
        user: safeUser
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  // POST /api/auth/google
  async function googleAuth(req, res) {
    try {
      const { credential, email: bodyEmail, name: bodyName, googleId: bodyGoogleId, avatar: bodyAvatar } = req.body;

      let profile = null;

      // Verify Google ID token if credential is supplied
      if (credential) {
        const googleResp = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );
        if (!googleResp.ok) {
          return res.status(401).json({
            success: false,
            message: 'Invalid Google OAuth token.'
          });
        }
        const tokenInfo = await googleResp.json();
        if (process.env.GOOGLE_CLIENT_ID && tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) {
          return res.status(401).json({
            success: false,
            message: 'Google token audience mismatch.'
          });
        }
        profile = {
          email: tokenInfo.email,
          name: tokenInfo.name || tokenInfo.email.split('@')[0],
          googleId: tokenInfo.sub,
          avatar: tokenInfo.picture || ''
        };
      } else if (bodyEmail) {
        profile = {
          email: bodyEmail,
          name: bodyName || bodyEmail.split('@')[0],
          googleId: bodyGoogleId || `google_${Date.now()}`,
          avatar: bodyAvatar || ''
        };
      }

      if (!profile || !profile.email) {
        return res.status(400).json({
          success: false,
          message: 'Google account information is required.'
        });
      }

      const { isMongoConnected, inMemoryUsers } = getContext();
      let user = await findUserByEmail(profile.email);

      if (!user) {
        const newUserPayload = {
          name: profile.name,
          email: profile.email.toLowerCase().trim(),
          role: 'Customer',
          authProvider: 'google',
          googleId: profile.googleId,
          avatar: profile.avatar,
          phone: '',
          address: { street: '', area: '', city: 'Bangalore', pincode: '' },
          isActive: true,
          lastLoginAt: new Date()
        };

        if (isMongoConnected()) {
          user = await User.create(newUserPayload);
        } else {
          user = {
            ...newUserPayload,
            id: `usr_${Date.now()}`,
            createdAt: new Date().toISOString()
          };
          inMemoryUsers.unshift(user);
        }
      } else {
        if (!user.isActive) {
          return res.status(403).json({
            success: false,
            message: 'Account has been deactivated.'
          });
        }
        if (isMongoConnected()) {
          user.lastLoginAt = new Date();
          if (!user.googleId) user.googleId = profile.googleId;
          if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
          await user.save();
        } else {
          user.lastLoginAt = new Date().toISOString();
          if (!user.googleId) user.googleId = profile.googleId;
          if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
        }
      }

      const safeUser = sanitizeUser(user);
      const token = signToken(safeUser);

      return res.json({
        success: true,
        token,
        user: safeUser
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /api/auth/me
  async function getMe(req, res) {
    try {
      const user = await findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      return res.json({ success: true, user: sanitizeUser(user) });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  // PUT /api/auth/profile
  async function updateProfile(req, res) {
    try {
      const { name, phone, address } = req.body;
      const user = await findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const { isMongoConnected } = getContext();
      if (isMongoConnected()) {
        if (name) user.name = name.trim();
        if (phone !== undefined) user.phone = phone;
        if (address) user.address = { ...user.address, ...address };
        await user.save();
      } else {
        if (name) user.name = name.trim();
        if (phone !== undefined) user.phone = phone;
        if (address) user.address = { ...user.address, ...address };
      }

      return res.json({ success: true, user: sanitizeUser(user) });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  return {
    signup,
    login,
    googleAuth,
    getMe,
    updateProfile,
    sanitizeUser
  };
}

module.exports = {
  createAuthController,
  sanitizeUser
};
