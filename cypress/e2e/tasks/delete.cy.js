describe("DELETE /tasks/:id", () => {
    beforeEach(function () {
        cy.fixture("tasks/delete").then(function (tasks) {
            this.tasks = tasks;
        });
    });

    it("delete task", function () {
        const { user, task } = this.tasks.remove;
        cy.task("deleteTask", { taskName: task.name, emailUser: user.email });
        cy.task("deleteUser", user.email);
        cy.postUser(user);

        cy.postSession(user).then((userResp) => {
            const token = userResp.body.token;

            cy.postTask(task, token).then((taskResp) => {
                cy.deleteTaskById(token, taskResp.body._id).then((response) => {
                    expect(response.status).to.eq(204);
                });
            });
        });
    });

    it("task not fount", function () {
        const { user, task } = this.tasks.not_found;
        cy.task("deleteTask", { taskName: task.name, emailUser: user.email });
        cy.task("deleteUser", user.email);
        cy.postUser(user);

        cy.postSession(user).then((userResp) => {
            cy.postTask(task, userResp.body.token).then((taskResp) => {
                /**
                 * Limpa a base de dados para que a tarefa que será buscada não exista
                 */
                cy.deleteTaskById(userResp.body.token, taskResp.body._id).then(
                    (response) => {
                        expect(response.status).to.eq(204);
                    },
                );

                // E logo depois continua o GET para validar que ela sumiu (404)
                cy.deleteTaskById(userResp.body.token, taskResp.body._id).then(
                    (response) => {
                        expect(response.status).to.eq(404);
                    },
                );
            });
        });
    });
});
