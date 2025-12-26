/// <reference types="cypress" />

describe('Login Form – Test Suite', () => {

    beforeEach(() => {
        cy.visit('https://www.portfoliovisualizer.com/login', { timeout: 40000 });
        cy.wait(1000); // wait for page scripts
    });

    afterEach(function () {
        cy.screenshot(this.currentTest.title);
    });

    // ---------- Minimal Helpers ----------
    function fillInput(id, value) {
        cy.get(`#${id}`).clear({ force: true }).type(value, { force: true, delay: 0 });
    }

    function submitForm() {
        cy.get('#submitButton').click({ force: true });
    }

    function expectError(msg) {
        cy.contains(msg, { matchCase: false, timeout: 8000 }).should('be.visible');
    }

    function expectSuccess() {
        cy.url({ timeout: 20000 }).should('match', /(dashboard|portfolio|overview)/i);
    }

    // ---------- Test Cases ----------
    it('TC-01: Baseline valid login', () => {
        fillInput('username', 'validuser@example.com');
        fillInput('password', '11111111');
        submitForm();
        expectSuccess();
    });

    it('TC-02: Email invalid format (missing @)', () => {
        fillInput('username', 'i233089isb.nu.edu.pk');
        fillInput('password', '11111111');
        submitForm();
        expectError('Invalid email format');
    });

    it('TC-03: Email invalid domain', () => {
        fillInput('username', 'i233089@xyz');
        fillInput('password', '11111111');
        submitForm();
        expectError('Invalid email format');
    });

    it('TC-04: Email empty', () => {
        fillInput('username', '');
        fillInput('password', '11111111');
        submitForm();
        expectError('Email required');
    });

    it('TC-05: Email unregistered', () => {
        fillInput('username', 'nonexistent@example.com');
        fillInput('password', 'Test1234!');
        submitForm();
        expectError('Account not found');
    });

    it('TC-06: Password too short (7 chars)', () => {
        fillInput('username', 'validuser@example.com');
        fillInput('password', '1111111');
        submitForm();
        expectError('Password too short');
    });

    it('TC-07: Password too long (257 chars)', () => {
        const longPwd = 'A'.repeat(257);
        fillInput('username', 'validuser@example.com');
        fillInput('password', longPwd);
        submitForm();
        expectError('Password too long');
    });

    it('TC-08: Wrong password', () => {
        fillInput('username', 'validuser@example.com');
        fillInput('password', 'WrongPass1!');
        submitForm();
        expectError('Invalid credentials');
    });

    it('TC-09: Password empty', () => {
        fillInput('username', 'validuser@example.com');
        fillInput('password', '');
        submitForm();
        expectError('Password required');
    });

});
