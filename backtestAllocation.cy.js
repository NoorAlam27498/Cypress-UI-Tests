/// <reference types="cypress" />

describe('Backtest Portfolio Test Suite', () => {
    const backtestUrl = 'https://www.portfoliovisualizer.com/backtest-asset-class-allocation';

    beforeEach(() => {
        // Visit Backtest page
        cy.visit(backtestUrl);

        // Open portfolio edit modal
        cy.contains('button', 'Edit Portfolio').click();

        // Remove backdrop overlay if present
        cy.window().then(win => {
            const backdrop = win.document.querySelector('.back-drop-elm');
            if (backdrop) backdrop.remove();
        });

        // Ensure form is visible
        cy.get('#custom-data-panel', { timeout: 10000 }).should('be.visible');
    });

    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

    function clickRun() {
        cy.get('#submitButton').click();
    }

    function assertResults() {
        cy.get('#analysisResults', { timeout: 20000 })
            .should('exist')
            .and('be.visible');
    }

    // TC-01
    it('TC-01: Custom Portfolio – Equal Allocation → Results', () => {
        cy.get('#portfolioNames').select('true');
        cy.get('#portfolioName1').clear().type('Portfolio 1', { delay: 50 });
        cy.get('#portfolioName2').clear();
        cy.get('#portfolioName3').clear();

        cy.get('#benchmark').select('-1');
        cy.get('#benchmarkSymbol').clear().type('SPY', { delay: 50 });

        cy.get('#allocationOptionsButton1').click();
        cy.contains('.dropdown-item', /Equal Weight/i).click();

        cy.get('#asset1').select('TotalStockMarket');
        cy.get('#asset2').select('TotalBond');

        cy.get('#allocation1_1').clear().type('50', { delay: 50 });
        cy.get('#allocation2_1').clear().type('50', { delay: 50 });
        cy.get('#total1').should('have.value', '100');

        clickRun();
        assertResults();
    });

    // TC-02
    it('TC-02: Default Portfolio – 100/0/0 Allocation → Results', () => {
        cy.get('#portfolioNames').select('false');

        cy.get('#benchmark').select('');
        cy.get('#asset1').select('TotalStockMarket');
        cy.get('#asset2').select('TotalBond');
        cy.get('#asset3').select('TotalBond');

        cy.get('#allocation1_1').clear().type('100', { delay: 50 });
        cy.get('#allocation2_1').clear().type('0', { delay: 50 });
        cy.get('#allocation3_1').clear().type('0', { delay: 50 });
        cy.get('#total1').should('have.value', '100');

        clickRun();
        assertResults();
    });

    // TC-03
    it('TC-03: Unknown Benchmark Ticker → Error Message', () => {
        cy.get('#benchmark').select('-1');
        cy.get('#benchmarkSymbol').clear().type('SP', { delay: 50 });

        clickRun();
        cy.contains('Unknown ticker symbol').should('be.visible');
    });

    // TC-04
    it('TC-04: Missing Asset Selection → Error', () => {
        cy.get('#asset1').select('');
        cy.get('#allocation1_1').clear().type('50', { delay: 50 });

        clickRun();
        cy.contains('Asset missing for the given allocation').should('be.visible');
    });

    // TC-05
    it('TC-05: Negative Allocation → Short Positions Not Allowed', () => {
        cy.get('#asset1').select('TotalStockMarket');
        cy.get('#asset2').select('TotalBond');
        cy.get('#asset3').select('TotalBond');

        cy.get('#allocation1_1').clear().type('-1', { delay: 50 });
        cy.get('#allocation2_1').clear().type('99', { delay: 50 });
        cy.get('#allocation3_1').clear().type('2', { delay: 50 });

        clickRun();
        cy.contains('Short positions are not allowed').should('be.visible');
    });

    // TC-06
    it('TC-06: Allocation Over 100 → Validation Error', () => {
        cy.get('#asset1').select('TotalStockMarket');
        cy.get('#allocation1_1').clear().type('101', { delay: 50 });

        clickRun();
        cy.contains('Please verify the portfolio allocation amounts for portfolio')
            .should('be.visible');
    });

    // TC-07
    it('TC-07: Negative Allocation on Asset 2 → Error', () => {
        cy.get('#asset2').select('TotalBond');
        cy.get('#allocation2_1').clear().type('-1', { delay: 50 });

        clickRun();
        cy.contains('Short positions are not allowed').should('be.visible');
    });

    // TC-08
    it('TC-08: Asset 2 Allocation >100 → Validation Error', () => {
        cy.get('#asset2').select('TotalBond');
        cy.get('#allocation2_1').clear().type('101', { delay: 50 });

        clickRun();
        cy.contains('Please verify the portfolio allocation amounts for portfolio')
            .should('be.visible');
    });

    // TC-09
    it('TC-09: Allocation Total 99% → Total Validation Error', () => {
        cy.get('#asset1').select('TotalStockMarket');
        cy.get('#asset2').select('TotalBond');
        cy.get('#asset3').select('TotalBond');

        cy.get('#allocation1_1').clear().type('20', { delay: 50 });
        cy.get('#allocation2_1').clear().type('30', { delay: 50 });
        cy.get('#allocation3_1').clear().type('49', { delay: 50 });

        clickRun();
        cy.contains('The allocations should add up to 100%').should('be.visible');
    });

});
