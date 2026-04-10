const users = [];

async function findAll() {
  return users;
}

async function findById(id) {
  return users.find((user) => user.id === id) || null;
}

async function create(payload) {
  const user = { id: users.length + 1, ...payload };
  users.push(user);
  return user;
}

module.exports = {
  findAll,
  findById,
  create,
};
