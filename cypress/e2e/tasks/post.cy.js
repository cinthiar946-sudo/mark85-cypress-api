describe("POST /tasks", () => {

    beforeEach(function () {
        /**
         * Carrega os dados do ficheiro tasks.json para a variável this.task, que será utilizada nos testes
         */
        cy.fixture('tasks/post').then(function (tasks) {
            this.task = tasks
        })
    });

    context("register a new task", function () {

        /**
         * Procura, na fila do RabbitMQ, a mensagem publicada para o utilizador informado.
         * Faz novas tentativas porque a mensagem pode demorar a chegar e a fila pode
         * conter mensagens de outros testes/execuções anteriores.
         */
        const findUserMessage = (user, retries = 10) => {
            return cy.getMessageQueue().then((response) => {
                expect(response.status).to.eq(200);

                const messages = response.body || [];
                const message = messages.find((m) =>
                    typeof m.payload === "string" && m.payload.includes(user.email)
                );

                if (!message && retries > 0) {
                    cy.wait(500);
                    return findUserMessage(user, retries - 1);
                }

                return message;
            });
        };

        /**
         * Testa a criação de uma nova tarefa, validando o status code, os dados retornados na resposta da API
         * e a mensagem publicada na fila
         */
        it("post task", function () {
            const { user, task } = this.task.create;

            /**
             * Garante a fila limpa antes do teste
             */
            cy.purgeQueueMessage().then((response) => {
                expect(response.status).to.eq(204);
            });

            /**
             * Limpa a base de dados antes de criar um novo utilizador e uma nova tarefa
             */
            cy.task("deleteUser", user.email);
            cy.postUser(user);

            /**
             * Cria um novo utilizador
             */
            cy.postSession(user).then((userResponse) => {
                /**
                 * Limpa a base de dados antes de criar uma nova tarefa
                 */
                cy.task("deleteTask", {
                    taskName: task.name,
                    emailUser: user.email,
                });

                /**
                 * Cria uma nova tarefa, validando o status code e os dados retornados na resposta da API
                 */
                cy.postTask(task, userResponse.body.token).then((response) => {
                    expect(response.status).to.eq(200);
                    expect(response.body.name).to.eq(task.name);
                    expect(response.body.tags).to.eql(task.tags);
                    expect(response.body.is_done).to.be.false;
                    expect(response.body.user).to.eq(
                        userResponse.body.user._id,
                    );
                });

                /**
                 * Valida a mensagem publicada na fila para ESTE utilizador
                 */
                findUserMessage(user).then((message) => {
                    expect(message, 'mensagem da tarefa na fila').to.not.be.undefined;
                    expect(message.payload).to.include(user.name.split(' ')[0]);
                    expect(message.payload).to.include(task.name);
                    expect(message.payload).to.include(user.email);
                });
            });
        });
    });

    /**
     * Testa a criação de uma tarefa duplicada, validando o status code e a mensagem de erro retornada na resposta da API
     */
    it("duplicate task", function () {
        const { user, task } = this.task.dup_task;

        /**
         * Limpa a base de dados antes de criar um novo utilizador e uma nova tarefa
         * Em seguida, cria um novo usuário e uma nova sessão para o mesmo, obtendo o token de autenticação necessário para criar tarefas
         */
        cy.task("deleteUser", user.email);
        cy.postUser(user);
        cy.postSession(user).then((userResponse) => {
            /**
             * Limpa a base de dados antes de criar uma nova tarefa
             */
            cy.task("deleteTask", {
                taskName: task.name,
                emailUser: user.email,
            });

            /**
             * Cria uma nova tarefa, validando o status code e os dados retornados na resposta da API
             * Em seguida, tenta criar a mesma tarefa novamente, esperando receber um erro de duplicação
             */
            cy.postTask(task, userResponse.body.token).then((response) => {
                expect(response.status).to.eq(200);
                cy.postTask(task, userResponse.body.token).then((response) => {
                    expect(response.status).to.eq(409);
                    expect(response.body.message).to.eq("Duplicated task!");
                });
            });
        });
    });
});
