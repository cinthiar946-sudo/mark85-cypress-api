describe('PUT /tasks/:id/done', () => {

    beforeEach(function () {
        cy.fixture('tasks/put').then(function (tasks) {
            this.tasks = tasks
        })
    })

    it('done task', function () {
        const { user, task } = this.tasks.update;

        cy.task('deleteTask', { taskName: task.name, emailUser: user.email });
        cy.task('deleteUser', user.email);
        cy.postUser(user);

        cy.postSession(user).then(userResp => {
            const token = userResp.body.token;

            cy.postTask(task, token).then(taskResp => {
                cy.doneTaskById(token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(204);

                    // Confirma que a tarefa ficou realmente concluída
                    cy.getTaskById(token, taskResp.body._id).then(getResp => {
                        expect(getResp.status).to.eq(200);
                        expect(getResp.body.is_done).to.be.true;
                    });
                });
            });
        });
    })

    it('task not found', function () {
        const { user, task } = this.tasks.not_found;

        cy.task('deleteTask', { taskName: task.name, emailUser: user.email });
        cy.task('deleteUser', user.email);
        cy.postUser(user);

        cy.postSession(user).then(userResp => {
            const token = userResp.body.token;

            cy.postTask(task, token).then(taskResp => {
                // Apaga a tarefa para garantir que ela não existe
                cy.deleteTaskById(token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(204);
                });

                // E agora tenta concluir a tarefa que já não existe (404)
                cy.doneTaskById(token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(404);
                });
            });
        });
    })
})
