describe('GhostRider Library E2E Tests', () => {
    it('loads the home page with books catalog and navigation links', () => {
        cy.visit('/');
        cy.contains('GhostRider Library').should('be.visible');
        cy.contains('Library Catalog').should('be.visible');
        cy.contains('Sign Up').should('be.visible');
        cy.contains('Sign In').should('be.visible');
    });

    it('allows navigating to Sign In and signing in as Admin', () => {
        cy.visit('/');
        cy.contains('Sign In').click();
        cy.url().should('include', '/signin');

        cy.get('input[type="email"]').type('losh@email.com');
        cy.get('input[type="password"]').type('password123');
        cy.get('button[type="submit"]').click();

        cy.contains('My Loans').should('be.visible');
        cy.contains('Users').should('be.visible');
        cy.contains('My Profile').should('be.visible');
        cy.contains('Sign Out').should('be.visible');
    });
});
