const { Task } = require('../models');

// Get all tasks for current user
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('❌ Get tasks error:', error.message);
    res.status(500).json({ 
      success: false,
      message: 'Server error fetching tasks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create a new task
const createTask = async (req, res) => {
  const { title, description, status } = req.body;
  
  // Validation
  if (!title) {
    return res.status(400).json({ 
      success: false,
      message: 'Please provide a title for the task' 
    });
  }
  
  try {
    const task = await Task.create({
      title,
      description: description || null,
      status: status || 'pending',
      user_id: req.user.id
    });
    
    res.status(201).json({
      success: true,
      task
    });
  } catch (error) {
    console.error('❌ Create task error:', error.message);
    res.status(500).json({ 
      success: false,
      message: 'Server error creating task',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update a task
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  
  try {
    const task = await Task.findOne({
      where: { id, user_id: req.user.id }
    });
    
    if (!task) {
      return res.status(404).json({ 
        success: false,
        message: 'Task not found' 
      });
    }
    
    // Update fields if provided
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    
    await task.save();
    
    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error('❌ Update task error:', error.message);
    res.status(500).json({ 
      success: false,
      message: 'Server error updating task',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Delete a task
const deleteTask = async (req, res) => {
  const { id } = req.params;
  
  try {
    const task = await Task.findOne({
      where: { id, user_id: req.user.id }
    });
    
    if (!task) {
      return res.status(404).json({ 
        success: false,
        message: 'Task not found' 
      });
    }
    
    await task.destroy();
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete task error:', error.message);
    res.status(500).json({ 
      success: false,
      message: 'Server error deleting task',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};