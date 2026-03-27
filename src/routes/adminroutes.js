const express = require('express');
const router = express.Router();
const { createUserAsAdmin, getAllUsers, updateUserMetadata, deleteUser } = require('../services/userservice');
const { requireAdmin } = require('../middleware/middleware');

// 1. Create User
router.post('/create-user', requireAdmin, async (req, res) => {
  try {
    const user = await createUserAsAdmin(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2. List all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Update User
router.put('/users/:id', requireAdmin, async (req, res) => {
  try {
    const result = await updateUserMetadata(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Delete User
router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    const result = await deleteUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
