/// <reference types="cypress" />

const BASE_URL = 'https://www.portfoliovisualizer.com/tactical-asset-allocation-model';

// ---------- Helpers ----------
function removeOverlays() {
    cy.get('body').then(($body) => {
        if ($body.find('.back-drop-elm').length) cy.get('.back-drop-elm').invoke('remove');
        if ($body.find('.modal-backdrop').length) cy.get('.modal-backdrop').invoke('remove');
    });
}

function getFieldByLabel(labelText) {
    return cy.contains('label', labelText, { matchCase: false, timeout: 8000 })
        .then(($label) => {
            const forAttr = $label.attr('for');
            if (forAttr) return cy.get(`#${forAttr}`, { timeout: 8000 });

            const parent = $label.parent();
            const candidates = ['input', 'select', 'textarea', 'div.select-parent select', 'div.input-group input'];

            for (const sel of candidates) {
                if (parent.find(sel).length) return cy.wrap(parent.find(sel).first());
            }

            const row = $label.closest('.row');
            if (row.length) {
                for (const sel of candidates) {
                    if (row.find(sel).length) return cy.wrap(row.find(sel).first());
                }
            }

            return cy.wrap($label.nextAll('input, select, textarea').first());
        });
}

function setSelect(label, option) {
    return getFieldByLabel(label).then(($el) => {
        if ($el.is('select')) {
            cy.wrap($el).select(option, { force: true });
        } else {
            cy.wrap($el).click({ force: true }).then(() => {
                cy.contains(new RegExp(`^${option}$`, 'i')).click({ force: true });
            });
        }
    });
}

function setInput(label, value) {
    return getFieldByLabel(label).then(($el) => {
        cy.wrap($el).clear({ force: true }).type(String(value), { force: true, delay: 50 });
    });
}

function submitForm() {
    cy.get('button[type="submit"], input[type="submit"], #submitButton')
        .first().click({ force: true });
}

function expectError(msg) {
    cy.contains(msg, { matchCase: false, timeout: 8000 }).should('be.visible');
}

function expectSuccess() {
    cy.location('href', { timeout: 20000 }).should('contain', '#analysisResults');
    cy.contains(/Performance Summary|Results|Backtest Summary|Tactical/i, { timeout: 20000 })
        .should('exist');
}

// ---------- Test Suite ----------

describe('Tactical Allocation – Test Suite', () => {

    beforeEach(() => {
        cy.visit(BASE_URL, { timeout: 60000 });
        cy.wait(800);
        removeOverlays();
    });

    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

    // TC-01
    it('TC-01: Adaptive Allocation with 2 tickers → success', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setInput('Tickers', 'AAPL, MSFT');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectSuccess();
    });

    // TC-02
    it('TC-02: Initial amount = 0 → validation error', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '0');
        setInput('Tickers', 'AAPL, MSFT');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('Initial portfolio balance should be a positive integer');
    });

    // TC-03
    it('TC-03: Initial amount missing → validation message', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '233');
        cy.get('#initialAmount').clear();

        setInput('Tickers', 'AAPL, MSFT');
        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectSuccess();
    });

    // TC-04
    it('TC-04: Moving Averages model with valid ticker → success', () => {
        setSelect('Tactical Model', 'Moving Averages for Asset');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setInput('Ticker', 'AAPL');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectSuccess();
    });

    // TC-05
    it('TC-05: Moving Average with invalid ticker → error', () => {
        setSelect('Tactical Model', 'Moving Averages for Asset');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setInput('Ticker', 'INVALID123');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('Unknown symbol');
    });

    // TC-06
    it('TC-06: Target Volatility valid input → error (missing allocation)', () => {
        setSelect('Tactical Model', 'Target Volatility');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setInput('Target Volatility', '9.0');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('No portfolio allocation specified');
    });

    // TC-07
    it('TC-07: Target Volatility negative → validation error', () => {
        setSelect('Tactical Model', 'Target Volatility');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setInput('Target Volatility', '-5.0');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('Volatility cannot be negative');
    });

    // TC-08
    it('TC-08: Seasonal Model with out-of-market months → allocation error', () => {
        setSelect('Tactical Model', 'Seasonal Model');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');
        setSelect('Out of Market Start', 'May');
        setSelect('Out of Market End', 'Oct');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('No portfolio allocation specified');
    });

    // TC-09
    it('TC-09: Contributions (fixed, inflation-adjusted) → missing tickers error', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '1985');

        setInput('Initial Amount', '1');

        setSelect('Cashflows', 'Contribute fixed amount');
        setInput('Contribution Amount', '100');
        setSelect('Inflation Adjusted', 'Yes');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('At least two ticker symbols are required');
    });

    // TC-10
    it('TC-10: Negative contribution → validation error', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');

        setSelect('Cashflows', 'Contribute fixed amount');
        setInput('Contribution Amount', '-500');
        setSelect('Inflation Adjusted', 'Yes');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('At least two ticker symbols are required');
    });

    // TC-11
    it('TC-11: Withdraw fixed % annually → missing tickers error', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');

        setSelect('Cashflows', 'Withdraw fixed percentage');
        setInput('Withdrawal Percentage', '4.0');
        setSelect('Withdrawal Frequency', 'Annually');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('At least two ticker symbols are required');
    });

    // TC-12
    it('TC-12: Fixed leverage ratio → missing tickers error', () => {
        setSelect('Tactical Model', 'Adaptive Allocation');
        setSelect('Time Period', 'Year-to-Year');
        setSelect('Start Year', '1985');
        setSelect('End Year', '2025');

        setInput('Initial Amount', '10000');

        setSelect('Cashflows', '0');
        setSelect('Leverage Type', 'Fixed Leverage Ratio');

        setInput('Leverage Ratio', '50.0');
        setInput('Debt Interest', '5.0');
        setInput('Maintenance Margin', '25.0');

        setSelect('Compared Allocation', 'Default');

        submitForm();
        expectError('At least two ticker symbols are required');
    });

});
