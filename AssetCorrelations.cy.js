/// <reference types="cypress" />

describe('Asset Correlations – Test Suite', () => {
    const baseUrl = 'https://www.portfoliovisualizer.com/asset-correlations';

    beforeEach(() => {
        cy.visit(baseUrl, { timeout: 60000 });
        cy.wait(800); // wait for page scripts
        // remove overlays if present
        cy.get('body').then($body => {
            if ($body.find('.back-drop-elm').length) {
                cy.get('.back-drop-elm').invoke('remove');
            }
        });
    });

    afterEach(function () {
        cy.screenshot(this.currentTest.title);
    });

    // ---------- Minimal Helpers ----------
    function fillField(id, value) {
        cy.get(`#${id}`, { timeout: 10000 }).clear({ force: true }).type(value, { force: true, delay: 0 });
    }

    function selectOption(id, value) {
        cy.get(`#${id}`).select(value, { force: true });
    }

    function submitAndExpectSuccess() {
        cy.get('#submitButton').click({ force: true });
        cy.location('href', { timeout: 20000 }).should('contain', 'asset-correlations#analysisResults');
        cy.get('body', { timeout: 20000 }).then($body => {
            if ($body.find('#analysisResults').length) {
                cy.get('#analysisResults').should('be.visible');
            } else if ($body.find('.pv-chart').length) {
                cy.get('.pv-chart').should('be.visible');
            } else {
                cy.contains(/Correlation matrix|Correlation Matrix|Correlation Table/i, { matchCase: false }).should('exist');
            }
        });
    }

    function submitAndExpectError(msg) {
        cy.get('#submitButton').click({ force: true });
        cy.wait(600);
        if (msg) cy.contains(msg, { timeout: 8000, matchCase: false }).should('be.visible');
    }

    function useLazyPortfolio(presetName) {
        cy.window().then(win => {
            if (typeof win.selectAssets === 'function') {
                win.selectAssets('#symbols', presetName);
            } else {
                fillField('symbols', presetName);
            }
        });
        cy.wait(200);
    }

    // ---------- Test Cases ----------
    it('TC-01 – Valid tickers, monthly + 36 months → success', () => {
        fillField('symbols', 'AAPL MSFT');
        fillField('startDate', '01/01/2023');
        fillField('endDate', '01/01/2023');
        selectOption('timePeriod', 'Monthly Returns');
        selectOption('months', '36');
        submitAndExpectSuccess();
    });

    it('TC-02 – Only one ticker → error', () => {
        fillField('symbols', 'AAPL');
        fillField('startDate', '01/01/2030');
        fillField('endDate', '01/01/2030');
        selectOption('timePeriod', 'Monthly Returns');
        selectOption('months', '36');
        submitAndExpectError('At least two ticker symbols are required');
    });

    it('TC-03 – Empty tickers → error', () => {
        fillField('symbols', '');
        fillField('startDate', '01/01/2030');
        fillField('endDate', '01/01/2030');
        selectOption('timePeriod', 'Daily Returns');
        selectOption('tradingDays', '60');
        submitAndExpectError('At least two ticker symbols are required');
    });

    it('TC-04 – Invalid tickers → error', () => {
        fillField('symbols', 'INVALID123, INVALID456');
        fillField('startDate', '01/01/2030');
        fillField('endDate', '01/01/2030');
        selectOption('timePeriod', 'Annual Returns');
        submitAndExpectError('Unknown symbol:');
    });

    it('TC-05 – Future dates → error', () => {
        fillField('symbols', 'AAPL, MSFT, GOOGL');
        fillField('startDate', '01/01/2030');
        fillField('endDate', '12/31/2031');
        selectOption('timePeriod', 'Monthly Returns');
        selectOption('months', '36');
        submitAndExpectError('Start date must be before end date');
    });

    it('TC-06 – End date before start → error', () => {
        fillField('symbols', 'AAPL, MSFT');
        fillField('startDate', '01/01/2023');
        fillField('endDate', '01/01/2022');
        selectOption('timePeriod', 'Daily Returns');
        selectOption('tradingDays', '60');
        submitAndExpectError('Start date must be before end date');
    });

    it('TC-07 – Date before earliest available → error', () => {
        fillField('symbols', 'AAPL, MSFT, GOOGL');
        fillField('startDate', '01/01/900');
        fillField('endDate', '12/31/2023');
        selectOption('timePeriod', 'Monthly Returns');
        selectOption('months', '36');
        submitAndExpectError('Invalid field value for field "startDate".');
    });

    it('TC-08 – Preset portfolio "Stocks/Bonds (60/40)" → success', () => {
        useLazyPortfolio('Stocks/Bonds (60/40)');
        fillField('startDate', '01/01/2020');
        fillField('endDate', '12/31/2023');
        selectOption('timePeriod', 'Monthly Returns');
        selectOption('months', '60');
        submitAndExpectSuccess();
    });

    it('TC-09 – One invalid ticker among valid ones → error', () => {
        fillField('symbols', 'AAPL, INVALID, MSFT');
        fillField('startDate', '01/01/2020');
        fillField('endDate', '12/31/2023');
        selectOption('timePeriod', 'Annual Returns');
        selectOption('months', '12');
        submitAndExpectError('Unknown symbol:');
    });

});
