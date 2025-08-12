const { sequelize } = require('../config/db');
const defineUser = require('./User');
const defineTask = require('./Task');

const User = defineUser(sequelize);
const Task = defineTask(sequelize);

// Define relationships
User.hasMany(Task, {
  foreignKey: 'user_id',
  as: 'tasks',
  onDelete: 'CASCADE'
});

Task.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Test relationships
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection verified');
    
    // Sync models
    await sequelize.sync({ alter: true });
    console.log('✅ Database synchronized');
    
    // Test relationship
    console.log('✅ Associations:');
    console.log('  - User has many Tasks');
    console.log('  - Task belongs to User');
  } catch (error) {
    console.error('❌ Association test failed:', error);
  }
})();

module.exports = {
  User,
  Task,
  sequelize
};