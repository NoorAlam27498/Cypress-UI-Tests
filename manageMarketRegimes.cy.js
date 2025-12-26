/// <reference types="cypress" />

describe('Market Regime Form Test Suite', () => {
    const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const regimesUrl = 'https://www.portfoliovisualizer.com/manage-market-regimes';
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

        // Navigate to Market Regimes page
        cy.visit(regimesUrl);
        cy.get('#createRegimeButton', { timeout: 10000 }).should('be.visible').click();

        // Form fields appear
        cy.get('#name', { timeout: 10000 }).should('be.visible');
    });

    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

    // TC-01
    it('TC-01: Baseline valid regime', () => {
        cy.get('#name').type('Regime Alpha', { delay: 50 });
        cy.get('#description').type('Upswing regime', { delay: 50 });
        cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)', { delay: 50 });

        cy.get('#submitButton').click();
        cy.contains('Market Regimes').should('be.visible');
    });

    // TC-02
    it('TC-02: Name blank', () => {
        cy.get('#name').clear();
        cy.get('#description').type('Leading bull market', { delay: 50 });
        cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)', { delay: 50 });

        cy.get('#submitButton').click();
        cy.contains('Regime name not specified').should('be.visible');
    });

    // TC-03
    it('TC-03: Duplicate name', () => {
        cy.get('#name').type('Regime Alpha', { delay: 50 });
        cy.get('#description').type('Another description', { delay: 50 });
        cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)', { delay: 50 });

        cy.get('#submitButton').click();
        cy.contains('Another regime with the same name already exists').should('be.visible');
    });

});
