/// <reference types="cypress" />

describe('Sign-Up Form – Full Test Suite (TC-01 to TC-24)', () => {
    const baseUrl = 'https://www.portfoliovisualizer.com/sign-up';

    // ---------- Helpers ----------
    function fillInput(id, value) {
        if (value !== undefined) {
            cy.get(`#${id}`).clear({ force: true }).type(value, { force: true, delay: 0 });
        }
    }

    function selectDropdown(id, value) {
        if (value !== undefined) {
            cy.get(`#${id}`).select(value, { force: true });
        }
    }

    function submitForm() {
        cy.get('#submitButton').click({ force: true });
    }

    function expectError(message) {
        cy.contains(message, { matchCase: false, timeout: 8000 }).should('be.visible');
    }

    beforeEach(() => {
        cy.visit(baseUrl, { timeout: 60000 });
    });

    afterEach(function () {
        cy.screenshot(this.currentTest.title.replace(/ /g, '-'));
    });

    const baseData = {
        profileType: 'Individual Investor',
        country: 'US',
        marketRegion: 'NA',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'OpenAI Ltd.',
        firmType: 'Financial Advisor',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
    };

    // ---------- Tests ----------

    it('TC-01 – Baseline valid signup', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', baseData.firstName);
        fillInput('lastName', baseData.lastName);
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000); // manual captcha
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

    it('TC-02 – Profile Type empty', () => {
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', baseData.firstName);
        fillInput('lastName', baseData.lastName);
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('Profile Type required');
    });

    it('TC-03 – First Name empty', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', '');
        fillInput('lastName', baseData.lastName);
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('First Name required');
    });

    it('TC-04 – First Name invalid characters', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', 'John123!');
        fillInput('lastName', baseData.lastName);
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('Invalid characters in First Name');
    });

    it('TC-05 – Last Name empty', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', baseData.firstName);
        fillInput('lastName', '');
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('Last Name required');
    });

    it('TC-06 – Last Name invalid characters', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', baseData.firstName);
        fillInput('lastName', 'Doe@123');
        fillInput('email', baseData.email);
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('Invalid characters in Last Name');
    });

    it('TC-07 – Invalid email format (missing @)', () => {
        selectDropdown('profileType', baseData.profileType);
        selectDropdown('country', baseData.country);
        selectDropdown('marketRegion', baseData.marketRegion);
        fillInput('firstName', baseData.firstName);
        fillInput('lastName', baseData.lastName);
        fillInput('email', 'johndoemail.com');
        fillInput('company', baseData.company);
        selectDropdown('companyType', baseData.firmType);
        fillInput('password', baseData.password);
        fillInput('confirmPassword', baseData.confirmPassword);
        cy.wait(100000);
        submitForm();
        expectError('Invalid email format');
    });

    it('TC-08 – Duplicate email', () => {
        fillInput('email', 'alreadyused@email.com');
        cy.wait(100000);
        submitForm();
        expectError('Email already in use');
    });

    it('TC-09 – Email empty', () => {
        fillInput('email', '');
        cy.wait(100000);
        submitForm();
        expectError('Email required');
    });

    it('TC-10 – Company empty', () => {
        fillInput('company', '');
        cy.wait(100000);
        submitForm();
        expectError('Company required');
    });

    it('TC-11 – Firm Type not selected', () => {
        selectDropdown('companyType', '');
        cy.wait(100000);
        submitForm();
        expectError('Firm Type required');
    });

    it('TC-12 – Password too short', () => {
        fillInput('password', '12345');
        fillInput('confirmPassword', '12345');
        cy.wait(100000);
        submitForm();
        expectError('Password too short');
    });

    it('TC-13 – Password too long', () => {
        const longPass = 'A'.repeat(257);
        fillInput('password', longPass);
        fillInput('confirmPassword', longPass);
        cy.wait(100000);
        submitForm();
        expectError('Password too long');
    });

    it('TC-14 – Password empty', () => {
        fillInput('password', '');
        fillInput('confirmPassword', '');
        cy.wait(100000);
        submitForm();
        expectError('Password required');
    });

    it('TC-15 – Confirm Password empty', () => {
        fillInput('confirmPassword', '');
        cy.wait(100000);
        submitForm();
        expectError('Confirm Password required');
    });

    it('TC-16 – Passwords do not match', () => {
        fillInput('password', 'Test1234!');
        fillInput('confirmPassword', 'Mismatch123!');
        cy.wait(100000);
        submitForm();
        expectError('Passwords do not match');
    });

    it('TC-17 – Country not selected', () => {
        selectDropdown('country', '');
        cy.wait(100000);
        submitForm();
        expectError('Country required');
    });

    it('TC-18 – Market Region not selected', () => {
        selectDropdown('marketRegion', '');
        cy.wait(100000);
        submitForm();
        expectError('Market Region required');
    });

    it('TC-19 – CAPTCHA not solved', () => {
        cy.wait(100000); // do not manually solve
        submitForm();
        expectError('CAPTCHA required');
    });

    it('TC-20 – First and Last Name with max valid chars', () => {
        const longName = 'A'.repeat(50);
        fillInput('firstName', longName);
        fillInput('lastName', longName);
        cy.wait(100000);
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

    it('TC-21 – Email with max valid length', () => {
        const longEmail = 'a'.repeat(64) + '@example.com';
        fillInput('email', longEmail);
        cy.wait(100000);
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

    it('TC-22 – Company with max valid chars', () => {
        const longCompany = 'B'.repeat(100);
        fillInput('company', longCompany);
        cy.wait(100000);
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

    it('TC-23 – Password with max valid chars (256)', () => {
        const maxPass = 'C'.repeat(256);
        fillInput('password', maxPass);
        fillInput('confirmPassword', maxPass);
        cy.wait(100000);
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

    it('TC-24 – All optional fields left empty', () => {
        fillInput('company', '');
        selectDropdown('companyType', '');
        cy.wait(100000);
        submitForm();
        cy.url({ timeout: 20000 }).should('include', '/dashboard').or('include', '/confirmation');
    });

});
