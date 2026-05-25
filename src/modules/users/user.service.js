const bcrypt = require("bcryptjs");

const userRepo = require("./user.repository");
const authRepo = require("../auth/auth.repository");
const mailService = require("../mail/mail.service");

const generatePassword = () =>
  Math.floor(10000000 + Math.random() * 90000000).toString();

const userService = {

  /* ================= CREATE USER ================= */
  async createUser(currentUser, data) {

    const {
      email,
      role_id,
      full_name,
      phone_number,
      gender,
      avatar_url,
      address,
      date_of_birth
    } = data;

    const exist = await authRepo.findByEmail(email);

    if (exist) {
      throw new Error("Email already exists");
    }

    const rawPassword = generatePassword();

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const userId = await userRepo.create({
      email,
      password: hashedPassword,
      role_id,
      created_by: currentUser.id,

      full_name,
      phone_number,
      gender,
      avatar_url,
      address,
      date_of_birth
    });

    try {
      await mailService.sendAccountEmail(
        email,
        rawPassword
      );
    } catch (err) {
      console.error("Mail error:", err.message);
    }

    return { userId };
  },

  /* ================= GET USERS ================= */
  async getAllUsers() {

    return await userRepo.findAll();

  },

  /* ================= GET USER BY ID ================= */
  async getUserById(id) {

    return await userRepo.findById(id);

  },

  /* ================= UPDATE USERS ================= */
  async updateUser(id, data) {

    const user = await userRepo.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    const payload = {
      role_id: data.role_id ?? user.role_id,
      is_active: data.is_active ?? user.is_active,

      full_name: data.full_name ?? user.full_name,

      phone_number:
        data.phone_number ?? user.phone_number,

      gender: data.gender ?? user.gender,

      avatar_url:
        data.avatar_url ?? user.avatar_url,

      address: data.address ?? user.address,

      date_of_birth:
        data.date_of_birth ?? user.date_of_birth
    };

    const result = await userRepo.update(
      id,
      payload
    );

    return result;
  },

  /* ================= TOGGLE LOCK USER ================= */
  async toggleLockUser(id, lock) {

    const user = await userRepo.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    if (lock) {

      const lockedUntil = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      );

      return await userRepo.lockAccount(
        id,
        lockedUntil
      );

    } else {

      return await userRepo.resetLoginAttempts(id);

    }
  },

  /* ================= UPDATE USER ROLE ================= */
  async updateUserRole(id, role) {

    const user = await userRepo.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    return await userRepo.update(id, {
      role_id: role,
      is_active: user.is_active,

      full_name: user.full_name,
      phone_number: user.phone_number,
      gender: user.gender,
      avatar_url: user.avatar_url,
      address: user.address,
      date_of_birth: user.date_of_birth
    });
  },

};

module.exports = userService;