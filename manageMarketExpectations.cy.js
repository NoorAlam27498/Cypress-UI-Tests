/// <reference types="cypress" />

describe('Manage Market Expectations Test Suite', () => {
    const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const expectationsUrl = 'https://www.portfoliovisualizer.com/manage-market-expectations';
    const email = 'nooralam27498@gmail.com';
    const password = '11111111';

    beforeEach(() => {
        // Login
        cy.visit(loginUrl);
        cy.get('form#loginForm', { timeout: 10000 }).should('be.visible');

        cy.get('input[name="email"], input[type="email"]')
            .clear().type(email, { delay: 50 });
        cy.get('input[name="password"], input[type="password"]')
            .clear().type(password, { delay: 50 });
        cy.get('button[type="submit"], input[type="submit"], button')
            .contains(/login/i)
            .click({ force: true });

        cy.get('header, nav, #main-content', { timeout: 10000 })
            .should('be.visible');

        // Navigate to Expectations page
        cy.visit(expectationsUrl);
        cy.get('#fatype1', { timeout: 15000 }).should('be.visible');

        // Intercept POST
        cy.intercept('POST', '**/manage-market-expectations').as('saveExpectations');
    });

    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

    function submit(expectSave = true) {
        cy.get('#submitExpectationsButton')
            .should('be.visible')
            .click({ force: true });

        if (expectSave) {
            return cy.wait('@saveExpectations', { timeout: 15000 });
        } else {
            return cy.wait(800);
        }
    }

    // TC-01
    it('TC-01: Asset Class - US Stock Market - 12% return - 5% vol → success', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('12', { delay: 50 });
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(true);
        cy.contains('Changes saved successfully.').should('be.visible');
    });

    // TC-02
    it('TC-02: Blank return → validation error', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear();
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(false);
        cy.contains('No expected return specified').should('be.visible');
    });

    // TC-03
    it('TC-03: Negative volatility → validation error', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('12', { delay: 50 });
        cy.get('#favolatility1').clear().type('-7', { delay: 50 });

        submit(false);
        cy.contains('Expected volatility must be positive').should('be.visible');
    });

    // TC-04
    it('TC-04: Return -999 allowed', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('-999', { delay: 50 });
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(true);
        cy.contains('Changes saved successfully.').should('be.visible');
    });

    // TC-05
    it('TC-05: Return -1000 → validation error', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('-1000', { delay: 50 });
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(false);
        cy.get('#fareturn1').should('have.value', '');
    });

    // TC-06
    it('TC-06: Return 999 allowed', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('999', { delay: 50 });
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(true).then((i) => {
            expect(i).to.exist;
        });
    });

    // TC-07
    it('TC-07: Return 1000 → validation error', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('1000', { delay: 50 });
        cy.get('#favolatility1').clear().type('5', { delay: 50 });

        submit(false);
        cy.get('#fareturn1').should('have.value', '');
    });

    // TC-08
    it('TC-08: Blank volatility allowed', () => {
        cy.get('#fatype1').select('Asset Class');
        cy.get('#faac1').select('US Stock Market');
        cy.get('#fareturn1').clear().type('12', { delay: 50 });
        cy.get('#favolatility1').clear();

        submit(true);
        cy.contains('Changes saved successfully.').should('be.visible');
    });

});
