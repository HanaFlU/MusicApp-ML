// src/lib/hash.js
import bcrypt from 'bcrypt';
import env from '../config/env.config.js';

const ROUNDS = env.BCRYPT_ROUNDS;

export async function hash(token) {
    return bcrypt.hash(token, ROUNDS);
}

export async function compare(token, tokenHash) {
    return bcrypt.compare(token, tokenHash);
}

