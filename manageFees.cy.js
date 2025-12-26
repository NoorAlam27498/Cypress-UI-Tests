describe('Portfolio Visualizer Manage Fee Feature', () => {

    function takeScreenshot(tcName) {
      cy.screenshot(tcName, { capture: 'runner' });
    }
  
    function loginAndGoToAddFeeStructure(email, password) {
      cy.visit('https://www.portfoliovisualizer.com/manage-fees');
      cy.get('#username').type(email);
      cy.get('#password').type(password);
      cy.get('#submitButton').click();
      cy.url().should('include', '/manage-fee');
      cy.get('#addFeeStructureButton').should('be.visible').click();
      cy.url().should('include', '/edit-fees');
    }
  
    beforeEach(() => {
      loginAndGoToAddFeeStructure('nooralam27498@gmail.com', '11111111');
    });

    // TC-1: Name is empty (should show validation error)
    it('TC-01 Empty Name', () => {
        // Leave #name blank
        cy.get('#submitButton').click();
        cy.contains('Name cannot be blank').should('be.visible');  // or .should('exist') if hidden error
        takeScreenshot('AddFeeStructure_NameEmpty');
    });
    
    // TC-2: Valid name and values (should save and show name somewhere)
    it('TC-02 Valid Name ', () => {
        // Fill valid name and leave other values as default (e.g., "Test Fee Structure")
        cy.get('#name').type('Test Fee Structure');
        // You might want to change #percentage/#type etc if needed, or leave defaults
        cy.get('#submitButton').click();
        // After save/submit: page should show the name of the added fee
        cy.contains('Test Fee Structure').should('be.visible');
        takeScreenshot('AddFeeStructure_NameValid');
    });
 // TC-03: annual amount empty
it('TC-03: Annual amount empty (Amount not specified)', () => {
    cy.get('#name').type('TC-03');
    cy.get('#type').select('Fixed Amount');
    cy.get('#amount').clear(); // Set annual amount to blank
    cy.get('#submitButton').click();
    cy.contains('Amount not specified').should('be.visible');
    takeScreenshot('AddFeeStructure_AnnualAmountEmpty');
  });
  
  // TC-04: annual amount set to 30 trillion
  it('TC-04: Annual amount 30,000,000,000,000 (out of bounds)', () => {
    cy.get('#name').type('TC-04');
    cy.get('#type').select('Fixed Amount');
    cy.get('#amount').clear().type('30000000000000');
    cy.get('#submitButton').click();
    cy.contains('Invalid field value for field "amount".').should('be.visible');
    takeScreenshot('AddFeeStructure_AnnualAmountOutOfBounds');
  });
  
  // TC-05: set inflation adjusted to No, annual increase to 10,000
  it('TC-05: Annual increase too high', () => {
    cy.get('#name').type('TC-05');
    cy.get('#type').select('Fixed Amount');
    cy.get('#inflationAdjusted').select('No');
    cy.get('#annualChange').clear().type('10000');
    cy.get('#submitButton').click();
    cy.contains('Annual change is outside of expected bounds').should('be.visible');
    takeScreenshot('AddFeeStructure_AnnualIncreaseTooHigh');
  });
 // TC-06: Name already exists (duplicate)
it('TC-06: Duplicate name', () => {
    cy.get('#name').clear().type('TC03'); // Previous name that exists
    cy.get('#type').select('Tiered Percentage');
    cy.get('#submitButton').click();
    cy.contains('Another fee structure with the same name already exists').should('be.visible');
    takeScreenshot('AddFeeStructure_DuplicateName');
  });
  
  // TC-07: All tiered values valid
  it('TC-07: Valid tiered percentage', () => {
    cy.get('#name').clear().type('TC-07');
    cy.get('#type').select('Tiered Percentage');
    cy.get('#successiveTiers').select('No');
    cy.get('#assets1').clear().type('100000');
    cy.get('#percentage1').clear().type('1.0');
    cy.get('#assets2').clear().type('200000');
    cy.get('#percentage2').clear().type('0.8');
    // Add more tiers as needed (optional)
    cy.get('#submitButton').click();
    cy.contains('TC-07').should('be.visible'); // Should appear after successful creation
    takeScreenshot('AddFeeStructure_Tiered_Valid');
  });
  
 // TC-08: Second tier asset lower than or equal to tier 1 (boundary error)
  it('TC-08: Tier 2 asset not greater than Tier 1', () => {
    cy.get('#name').clear().type('TC-08');
    cy.get('#type').select('Tiered Percentage');
    cy.get('#successiveTiers').select('No');
    cy.get('#assets1').clear().type('150000');
    cy.get('#percentage1').clear().type('1.5');
    cy.get('#assets2').clear().type('150000'); // should be greater than previous
    cy.get('#percentage2').clear().type('1.0');
    cy.get('#submitButton').click();
    cy.contains('Tier #2 asset level is not greater than assets for tier #1').should('be.visible');
    takeScreenshot('AddFeeStructure_Tiered_AssetBoundary');
  });
  

//TCM-09: Clear first 3 tiers and asset values, expect asset validation error
it('TCM-09: All tiers empty', () => {
    cy.get('#name').clear().type('TCM-09');
    cy.get('#type').select('Tiered Percentage');
    // Clear asset values and percentages for first 3 tiers
    cy.get('#assets1').clear();
    cy.get('#percentage1').clear();
    cy.get('#assets2').clear();
    cy.get('#percentage2').clear();
    cy.get('#assets3').clear();
    cy.get('#percentage3').clear();
    // Attempt to submit form
    cy.get('#submitButton').click();
    // Assert error message for first tier asset
    cy.contains('Expected positive value for assets on tier #1').should('be.visible');
    takeScreenshot('AddFeeStructure_TieredPct_AllTiersCleared');
  });
  
  
  //TC-10: Negative/invalid percentage for a tier
  it('TC-10: Negative or invalid tier percentage', () => {
    cy.get('#name').clear().type('TC-10');
    cy.get('#type').select('Tiered Percentage');
    cy.get('#assets1').clear().type('100000');
    cy.get('#percentage1').clear().type('-1.0');
    cy.get('#submitButton').click();
    cy.contains('Invalid values on tier #1').should('be.visible');
    takeScreenshot('AddFeeStructure_Tiered_PctNegative');
  });
  
  // TC-11: Extremely high percentage
  it('TC-11: Extreme percentage', () => {
    cy.get('#name').clear().type('TC-11');
    cy.get('#type').select('Tiered Percentage');
    cy.get('#assets1').clear().type('100000');
    cy.get('#percentage1').clear().type('200');
    cy.get('#submitButton').click();
    cy.contains('Invalid values on tier #1').should('be.visible');
    takeScreenshot('AddFeeStructure_Tiered_PctExtreme');
  });
  // TC-12: Leave percentage empty, expect error
it('TC-12: Percentage empty (Performance Based)', () => {
    cy.get('#name').clear().type('TC-12');
    cy.get('#type').select('Performance Based');
    cy.get('#percentage').clear(); // Annual Percentage of Assets empty
    cy.get('#submitButton').click();
    cy.contains('Percentage value of assets not specified').should('be.visible');
    takeScreenshot('AddFeeStructure_PerformanceBased_PctEmpty');
  });
  
  // TC-13: Leave incentive fee empty, expect error
  it('TC-13: Incentive fee empty', () => {
    cy.get('#name').clear().type('TC-13');
    cy.get('#type').select('Performance Based');
    cy.get('#incentiveRate').clear(); // Incentive Fee empty
    cy.get('#submitButton').click();
    cy.contains('Incentive rate not specified').should('be.visible');
    takeScreenshot('AddFeeStructure_PerformanceBased_IncentiveEmpty');
  });
  
  // TC-14: Use hurdle rate = yes, then leave hurdle rate empty, expect error
  it('TC-14: Use Hurdle Rate = Yes, but Hurdle Rate is empty', () => {
    cy.get('#name').clear().type('TC-14');
    cy.get('#type').select('Performance Based');
    cy.get('#useHurdle').select('Yes'); // Enable Hurdle Rate
    cy.get('#hurdleRate').clear(); // Hurdle Rate empty
    cy.get('#submitButton').click();
    cy.contains('Hurdle rate not specified').should('be.visible');
    takeScreenshot('AddFeeStructure_PerformanceBased_HurdleEmpty');
  });
  
  });
  