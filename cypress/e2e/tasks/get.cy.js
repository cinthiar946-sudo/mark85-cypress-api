describe('GET /tasks', () => {

    beforeEach(function () {
        cy.fixture('tasks/get').then(function (tasks) {
            this.task = tasks
        })
    })

    it('get my tasks', function () {
        const { user, tasks } = this.task.list

        cy.task('deleteTaskslike', 'Mock test')
        cy.task('deleteUser', user.email)
        cy.postUser(user)

        cy.postSession(user).then(respUser => {
            tasks.forEach(function (t) {
                cy.postTask(t, respUser.body.token)
            })

            cy.getTasks(respUser.body.token).then(response => {
                expect(response.status).to.eq(200)
            }).its('body')
                .should('be.an', 'array')
                .and('have.length', tasks.length)
        })
    })
})

describe('GET /tasks/:id', () => {

    beforeEach(function () {
        cy.fixture('tasks/get').then(function (tasks) {
            this.tasks = tasks
        })
    })

    it('get unique task', function () {
        const { user, task } = this.tasks.unique;
        cy.task('deleteTask', { taskName: task.name, emailUser: user.email });
        cy.task('deleteUser', user.email);
        cy.postUser(user);

        cy.postSession(user).then(userResp => {
            const token = userResp.body.token;

            cy.postTask(task, token).then(taskResp => {
                cy.getTaskById(token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(200);
                });
            });
        });
    })

    it('task not fount', function () {
        const { user, task } = this.tasks.not_found
        cy.task('deleteTask', { taskName: task.name, emailUser: user.email })
        cy.task('deleteUser', user.email)
        cy.postUser(user)

        cy.postSession(user).then(userResp => {
            cy.postTask(task, userResp.body.token).then(taskResp => {

                /**
                 * Limpa a base de dados para que a tarefa que será buscada não exista
                 */
                cy.deleteTaskById(userResp.body.token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(204);
                });

                // E logo depois continua o GET para validar que ela sumiu (404)
                cy.getTaskById(userResp.body.token, taskResp.body._id).then(response => {
                    expect(response.status).to.eq(404)
                });
            })
        })
    })
})
