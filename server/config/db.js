const mongoose = require('mongoose');
const dns = require('dns');

let cachedPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (cachedPromise) {
        return cachedPromise;
    }

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI não está definida nas variáveis de ambiente.');
    }

    mongoose.set('strictQuery', true);

    cachedPromise = (async () => {
        try {
            await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 10000
            });
        } catch (error) {
            if (uri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ETIMEOUT|ENOTFOUND/i.test(error.message)) {
                console.warn('[MongoDB] Falha na resolução DNS SRV local; a tentar com DNS público (1.1.1.1 / 8.8.8.8)...');
                dns.setServers(['1.1.1.1', '8.8.8.8']);
                await mongoose.connect(uri, {
                    serverSelectionTimeoutMS: 10000
                });
            } else {
                throw error;
            }
        }

        console.log(`[MongoDB] Ligado com sucesso à base de dados: ${mongoose.connection.name}`);
        return mongoose.connection;
    })();

    try {
        return await cachedPromise;
    } catch (error) {
        cachedPromise = null;
        throw error;
    }
}

module.exports = { connectDB };
