/**
 * app.js - Main Application Logic
 * 
 * Focused Update Pass: AI-Powered Developer Positioning.
 * Handles UI animations via IntersectionObserver and form submission
 * to Formspree without page reloads.
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('[App] Initializing portfolio website scripts...');

    // =========================================================================
    // SCROLL ANIMATIONS (Intersection Observer)
    // =========================================================================

    // We use an IntersectionObserver here to trigger animations only when
    // elements enter the viewport. This is much more performant than binding
    // to the scroll event because the browser handles the intersection checks
    // natively off the main thread.
    const observerOptions = {
        root: null, // viewport
        rootMargin: '0px',
        threshold: 0.15 // trigger when 15% of the element is visible
    };

    const animateOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                console.log(`[Animation] Element intersecting, adding visible class:`, entry.target);
                // Add the class that triggers the CSS transition
                entry.target.classList.add('is-visible');
                // Unobserve after animating so it only happens once per page load
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Select all elements that need to animate
    const blurElements = document.querySelectorAll('.animate-blur-up');
    const fadeElements = document.querySelectorAll('.fade-up');

    console.log(`[Animation] Found ${blurElements.length} blur elements and ${fadeElements.length} fade elements.`);

    blurElements.forEach(el => animateOnScroll.observe(el));
    fadeElements.forEach(el => animateOnScroll.observe(el));


    // =========================================================================
    // MOBILE MENU TOGGLE
    // =========================================================================

    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active'); // for future animation
        });

        // Close menu when a link is clicked
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // =========================================================================
    // NAVIGATION STICKY BEHAVIOR
    // =========================================================================

    const navbar = document.getElementById('navbar');

    // We add a scroll listener for the navbar to give it a dark theme when 
    // it scrolls over the dark hero section, but in this design the hero is at the top.
    // Instead, we just add a subtle shadow when scrolling down to separate it from content.
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = 'var(--shadow-sm)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    });


    // =========================================================================
    // CONTACT FORM HANDLING
    // =========================================================================

    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const submitBtn = document.getElementById('submitBtn');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            // Prevent the default HTML form submission which would cause a page reload
            e.preventDefault();

            console.log('[Contact Form] Submission intercepted. Processing data...');

            // Extract data from the form inputs
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());

            console.log('[Contact Form] Data captured:', data);

            // Disable the button to prevent multiple submissions while waiting for response
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending...';
            submitBtn.disabled = true;

            try {
                // We use fetch to send data to Formspree asynchronously.
                // You must replace 'YOUR_FORMSPREE_ID' with your actual Formspree endpoint ID.
                console.log('[Contact Form] Sending POST request to Formspree...');

                const response = await fetch('https://formspree.io/f/mvzdwvob', {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                console.log('[Contact Form] Response received. Status:', response.status);

                if (response.ok) {
                    console.log('[Contact Form] Message sent successfully.');
                    // Hide the form and show the success message in its place
                    contactForm.classList.add('hidden');
                    formSuccess.classList.remove('hidden');
                } else {
                    // If the server responds but with an error status (e.g. 400 Bad Request)
                    const errorData = await response.json();
                    console.error('[Contact Form] Formspree returned an error:', errorData);
                    alert('There was a problem sending your message. Please try again.');

                    // Reset button state
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                }
            } catch (error) {
                // Catch network errors (e.g., user lost internet connection during submit)
                console.error('[Contact Form] Network or configuration error:', error);
                alert('A network error occurred. Please check your connection and try again.');

                // Reset button state
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    } else {
        console.warn('[App] Contact form not found in the DOM.');
    }
});
