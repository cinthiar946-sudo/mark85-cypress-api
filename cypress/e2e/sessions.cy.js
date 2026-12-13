describe('POST /sessions', () => {

    beforeEach(() => {
        cy.fixture('users').then(function (users) {
            this.users = users
        })
    })

    it('user sessions', function () {
        const login = this.users.login;

        cy.task('deleteUser', login.email)
        cy.postUser(login)

        cy.postSession(login).then((response) => {
            const { user, token } = response.body
            expect(response.status).to.eq(200)
            expect(user.name).to.eq(login.name)
            expect(user.email).to.eq(login.email)
            expect(token).not.to.be.empty
        })
    })

    it('Password invalida', function () {
        const user = this.users.inv_pass

        cy.postSession(user).then((response) => {
            expect(response.status).to.eq(401)
        })
    })

    it('email not found', function () {
        const user = this.users.email_404

        cy.postSession(user).then((response) => {
            expect(response.status).to.eq(401)
        })
    })

})
