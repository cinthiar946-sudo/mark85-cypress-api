function getEnv() {
     return cy.env(['amqpHost', 'amqpQueueName', 'amqpUser', 'amqpPassword']);
}


const getBasicAuth = function (username, password) {
    const credentials = `${username}:${password}`;
    return `Basic ${Buffer.from(credentials).toString("base64")}`;
};

Cypress.Commands.add("purgeQueueMessage", () => {
       return getEnv().then(res => {
        const { amqpHost, amqpQueueName, amqpUser, amqpPassword } = res;
        return cy.request({
            url: `${amqpHost}/${amqpQueueName}/contents`,
            method: "DELETE",
            body: {
                vhost: "/",
                name: amqpQueueName,
                mode: "purge",
            },
            headers: {
                authorization: getBasicAuth(amqpUser, amqpPassword)
            },
            failOnStatusCode: false,
        }).then((response) => {
            return response;
        });
    })
});

Cypress.Commands.add("getMessageQueue", (count = 10) => {

     return getEnv().then(res => {
        const { amqpHost, amqpQueueName, amqpUser, amqpPassword } = res;
         return cy.api({
            url: `${amqpHost}/${amqpQueueName}/get`,
            method: "POST",
            body: {
                vhost: "/",
                name: amqpQueueName,
                truncate: "50000",
                ackmode: "ack_requeue_true",
                encoding: "auto",
                count: String(count),
            },
            headers: {
                authorization: getBasicAuth(amqpUser, amqpPassword)
            },
            failOnStatusCode: false,
        }).then((response) => {
            return response;
        });
    });
});
