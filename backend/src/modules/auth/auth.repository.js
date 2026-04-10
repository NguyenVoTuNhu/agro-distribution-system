const users = [];

async function findByEmail(email) {
  return users.find((user) => user.email === email) || null;
}

async function create(payload) {
  const user = { id: users.length + 1, ...payload };
  users.push(user);
  return user;
}

module.exports = {
  findByEmail,
  create,
};
