require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const readline = require('node:readline/promises');
const { Writable } = require('node:stream');

const User = require('../src/models/User');

const {
    registerSchema
} = require('../src/validators/auth.validator');

let muted = false;

const output = new Writable({
    write(chunk, encoding, callback) {
        if (!muted) {
            process.stdout.write(chunk, encoding);
        }

        callback();
    }
});

const rl = readline.createInterface({
    input: process.stdin,
    output,
    terminal: true
});

const createAdmin = async () => {
    try {
        console.log('\n=== Secure Admin Account Setup ===\n');

        const name = await rl.question('Admin name: ');
        const email = await rl.question('Admin email: ');

        process.stdout.write('Admin password: ');
        muted = true;

        const password = await rl.question('');

        muted = false;
        process.stdout.write('\n');

        const result = registerSchema.safeParse({
            name,
            email,
            password
        });

        if (!result.success) {
            console.error('Invalid admin account details.');

            for (const issue of result.error.issues) {
                console.error(
                    `${issue.path.join('.')}: ${issue.message}`
                );
            }

            process.exitCode = 1;
            return;
        }

        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is required');
        }

        await mongoose.connect(
            process.env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 15000
            }
        );

        await User.init();

        const existingUser = await User.findOne({
            email: result.data.email
        });

        if (existingUser) {
            console.error('An account with this email already exists.');
            process.exitCode = 1;
            return;
        }

        const hashedPassword = await bcrypt.hash(
            result.data.password,
            12
        );

        const admin = await User.create({
            name: result.data.name,
            email: result.data.email,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('\nAdmin account created successfully.');
        console.log('Name:', admin.name);
        console.log('Email:', admin.email);
        console.log('Role:', admin.role);

    } catch (error) {
        console.error('Admin creation failed:', error.name);
        process.exitCode = 1;

    } finally {
        muted = false;
        rl.close();
        await mongoose.disconnect();
    }
};

createAdmin();