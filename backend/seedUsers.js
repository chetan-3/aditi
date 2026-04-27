const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-ticketing', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        // Clear existing users
        await User.deleteMany({});

        // Create admin user
        const admin = new User({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'admin123',
            role: 'admin',
            isVerified: true
        });

        // Create regular users
        const users = [
            {
                name: 'John Doe',
                email: 'preetihabib06@gmail.com',
                password: '9035816279PpP',
                isVerified: true
            }, 
             {
                name: 'chetan pawar',
                email: 'chetanpujari003@gmail.com',
                password: 'user_123',
                isVerified: true
            }
           
        ];

        // Save users
        await admin.save();
        for (const userData of users) {
            const user = new User(userData);
            await user.save();
        }

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedUsers(); 