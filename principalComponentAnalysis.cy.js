/// <reference types="cypress" />

describe('Principal Component Analysis – Test Suite', () => {

    // Helper: Fill PCA form
    const fillPCA = ({
        tickers = '',
        start = '',
        end = '',
        timePeriod = 'Daily Returns',
        returnMatrix = 'Correlation Matrix',
        normalize = 'No'
    }) => {

        cy.get('#symbols', { timeout: 10000 })
            .clear()
            .type(tickers, { delay: 50 });

        cy.get('#startDate')
            .clear()
            .type(start, { delay: 50 });

        cy.get('#endDate')
            .clear()
            .type(end, { delay: 50 });

        cy.get('#timePeriod').select(timePeriod);
        cy.get('#useCorrelationMatrix').select(returnMatrix);
        cy.get('#normalizeComponentWeights').select(normalize);
    };

    // Helper: Submit button
    const submitPCA = () => {
        cy.get('#submitButton').click({ force: true });
    };

    // Helper: Check for error message
    const expectError = (text) => {
        cy.contains(text, { matchCase: false }).should('be.visible');
    };

    // Before each test
    beforeEach(() => {
        cy.visit('https://www.portfoliovisualizer.com/principal-component-analysis', { timeout: 40000 });

        // Ensure page loaded
        cy.get('#symbols', { timeout: 15000 }).should('be.visible');
    });

    // Screenshot handler
    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

    // -----------------------------
    // TC-01 — SUCCESS CASE
    // -----------------------------
    it('TC-01: Valid tickers → PCA should run successfully', () => {

        fillPCA({
            tickers: 'AAPL, MSFT, GOOGL',
            start: '01/01/2020',
            end: '12/31/2023',
            timePeriod: 'Daily Returns',
            returnMatrix: 'Correlation Matrix',
            normalize: 'No'
        });

        submitPCA();

        cy.get('#analysisResults', { timeout: 20000 })
            .should('exist')
            .and('be.visible');
    });

    // -----------------------------
    // TC-02 — Tickers required
    // -----------------------------
    it('TC-02: Empty tickers → Error', () => {

        fillPCA({
            tickers: 'AAPL',
            start: '01/01/2020',
            end: '12/31/2023',
            timePeriod: 'Monthly Returns',
            returnMatrix: 'Covariance Matrix',
            normalize: 'Yes'
        });

        cy.get('#symbols').clear();

        submitPCA();

        expectError('At least two ticker symbols are required');
    });

    // -----------------------------
    // TC-03 — End < Start
    // -----------------------------
    it('TC-03: End date earlier than start → Error', () => {

        fillPCA({
            tickers: 'AAPL MSFT',
            start: '01/01/2020',
            end: '01/01/2019',
            timePeriod: 'Daily Returns',
            returnMatrix: 'Correlation Matrix',
            normalize: 'No'
        });

        submitPCA();

        expectError('Start date must be before end date');
    });

    // -----------------------------
    // TC-04 — Future dates
    // -----------------------------
    it('TC-04: Future dates → Error', () => {

        fillPCA({
            tickers: 'AAPL MSFT',
            start: '01/01/2030',
            end: '12/31/2030',
            timePeriod: 'Monthly Returns',
            returnMatrix: 'Covariance Matrix',
            normalize: 'Yes'
        });

        submitPCA();

        expectError('Start date must be before current date');
    });

    // -----------------------------
    // TC-05 — Invalid ticker
    // -----------------------------
    it('TC-05: Contains invalid ticker → Error', () => {

        fillPCA({
            tickers: 'AAPL, INVALID, MSFT',
            start: '01/01/2020',
            end: '12/23/2023',
            timePeriod: 'Monthly Returns',
            returnMatrix: 'Covariance Matrix',
            normalize: 'Yes'
        });

        submitPCA();

        expectError('No ticker found for symbol INVALID');
    });
});
