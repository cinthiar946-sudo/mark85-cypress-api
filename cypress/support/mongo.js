const { MongoClient } = require('mongodb')

// Usa MONGO_URI do ambiente se existir; caso contrário, o MongoDB local do docker compose
const mongoUri = process.env.MONGO_URI || 'mongodb://mark85:mark85@localhost:27017/markdb?authSource=admin';

// Usa o banco definido na URI (ex.: /markdb). Se não houver, usa MONGO_DB ou "test"
const dbName = process.env.MONGO_DB || (new URL(mongoUri).pathname.replace(/^\//, '') || 'test');

const client = new MongoClient(mongoUri)

// Função para ligar à base de dados
async function connect() {
    await client.connect();
    return client.db(dbName);
}

/**
 * Função para desconextar a base de dados
 */
async function disconnect() {
    await client.disconnect();
}

// Função para apagar utilizador
async function deleteUser(email) {
    const db = await connect();
    const users = db.collection('users');
    await users.deleteMany({ email: email });
}

/**
 * Função para apagar tarefa
 * @param {*} taskName 
 * @param {*} emailUser 
 */
async function deleteTask(taskName) {
    const db = await connect();
    const tasks = await db.collection('tasks');
    await tasks.deleteMany({ name: taskName });
}

module.exports = { connect, disconnect, deleteUser, deleteTask }
