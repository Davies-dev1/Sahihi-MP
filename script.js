
/* =================================
   SAHIHI — JAVASCRIPT
================================= */

document.addEventListener("DOMContentLoaded", function () {

  // 1. Smooth navigation

  const navigationLinks = document.querySelectorAll(
    '.main-nav a, .header-button, .primary-button, .site-footer .logo'
  );

  navigationLinks.forEach(function (link) {

    link.addEventListener("click", function (event) {

      const targetId = link.getAttribute("href");

      if (!targetId || !targetId.startsWith("#")) {
        return;
      }

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        history.replaceState(null, "", targetId);
      }

    });

  });


  // 2. Product discovery interaction

  const productSection = document.querySelector("#product-list");

  if (productSection) {

    productSection.setAttribute("tabindex", "0");

    productSection.setAttribute(
      "aria-label",
      "Product collection coming soon"
    );

  }


  // 3. Footer year

  const copyright = document.querySelector(".copyright");

  if (copyright) {
    const currentYear = new Date().getFullYear();

    copyright.textContent =
      "© " + currentYear + " Sahihi. All rights reserved.";
  }


  // 4. Confirm the website has loaded

  console.log("Sahihi website is ready.");

});
