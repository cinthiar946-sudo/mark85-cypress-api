const { defineConfig } = require("cypress");
const { connect } = require("./cypress/support/mongo");
const { allureCypress } = require('allure-cypress/reporter');
require('dotenv').config()

module.exports = defineConfig({
    e2e: {
        async setupNodeEvents(on, config) {
            allureCypress(on, config);
            const db = await connect();

            on("task", {
                async deleteUser(email) {
                    const users = db.collection("users");
                    await users.deleteMany({ email: email });
                    return null;
                },
                async deleteTask({ taskName, emailUser }) {
                    const user = await db
                        .collection("users")
                        .findOne({ email: emailUser });
                    if (!user) {
                        return null;
                    }

                    const tasks = db.collection("tasks");

                    await tasks.deleteMany({ name: taskName, user: user._id });
                    return null;
                },
                async deleteTaskslike(key) {
                    const tasks = db.collection("tasks");
                    await tasks.deleteMany({ name: { $regex: key } });
                    return null;
                },
            });
        return config
        },
        baseUrl: process.env.BASE_URL,
        video: false,
        screenshotOnRunFailure: false,
    },
    env: {
        amqpHost: process.env.AMQP_HOST,
        amqpQueueName: process.env.AMQP_QUEUENAME,
        amqpUser: process.env.AMQP_USER,
        amqpPassword: process.env.AMQP_PASSWORD,
    },
});