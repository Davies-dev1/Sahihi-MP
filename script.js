
/* =========================================
   SAHIHI — PRODUCT CATALOGUE
   Demonstration prototype
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // -----------------------------------------
  // SAMPLE PRODUCT DATA
  // These are demonstration listings only.
  // -----------------------------------------

  const products = [
    {
      id: 1,
      name: "Wireless Headphones",
      category: "electronics",
      categoryLabel: "Electronics",
      price: 2500,
      icon: "🎧",
      description: "A sample pair of wireless headphones for everyday listening.",
      details: "This demonstration listing represents wireless headphones designed for music, calls and everyday use.",
      seller: "Sample electronics seller"
    },
    {
      id: 2,
      name: "Smartphone",
      category: "electronics",
      categoryLabel: "Electronics",
      price: 18500,
      icon: "📱",
      description: "A sample smartphone listing with a modern design.",
      details: "This demonstration listing represents a smartphone. Specifications, condition and availability would need confirmation from a real seller.",
      seller: "Sample electronics seller"
    },
    {
      id: 3,
      name: "Classic Backpack",
      category: "fashion",
      categoryLabel: "Fashion",
      price: 1800,
      icon: "🎒",
      description: "A practical sample backpack for everyday activities.",
      details: "This demonstration listing represents a backpack suitable for carrying everyday essentials.",
      seller: "Sample fashion seller"
    },
    {
      id: 4,
      name: "Casual Sneakers",
      category: "fashion",
      categoryLabel: "Fashion",
      price: 3200,
      icon: "👟",
      description: "A sample pair of casual everyday sneakers.",
      details: "This demonstration listing represents casual footwear. Size, materials and condition would need confirmation.",
      seller: "Sample fashion seller"
    },
    {
      id: 5,
      name: "Table Lamp",
      category: "home",
      categoryLabel: "Home and living",
      price: 1500,
      icon: "💡",
      description: "A simple sample lamp for a home or workspace.",
      details: "This demonstration listing represents a table lamp. Its actual features and electrical specifications would need confirmation.",
      seller: "Sample home goods seller"
    },
    {
      id: 6,
      name: "Decorative Cushion",
      category: "home",
      categoryLabel: "Home and living",
      price: 900,
      icon: "🛋️",
      description: "A sample decorative cushion for comfortable spaces.",
      details: "This demonstration listing represents a decorative home cushion. Fabric, dimensions and care instructions would need confirmation.",
      seller: "Sample home goods seller"
    },
    {
      id: 7,
      name: "Wrist Watch",
      category: "accessories",
      categoryLabel: "Accessories",
      price: 2200,
      icon: "⌚",
      description: "A sample wristwatch with a classic appearance.",
      details: "This demonstration listing represents a wristwatch. Brand, materials, movement and condition would need confirmation.",
      seller: "Sample accessories seller"
    },
    {
      id: 8,
      name: "Everyday Handbag",
      category: "accessories",
      categoryLabel: "Accessories",
      price: 2800,
      icon: "👜",
      description: "A sample handbag for everyday use.",
      details: "This demonstration listing represents an everyday handbag. Materials, dimensions and condition would need confirmation.",
      seller: "Sample accessories seller"
    }
  ];

  // -----------------------------------------
  // PAGE ELEMENTS
  // -----------------------------------------

  const productList = document.getElementById("product-list");
  const searchInput = document.getElementById("product-search");
  const categoryList = document.getElementById("category-list");
  const productCount = document.getElementById("product-count");
  const noResults = document.getElementById("no-results");

  const productDialog = document.getElementById("product-dialog");
  const productDetails = document.getElementById("product-details");
  const closeDialog = document.getElementById("close-dialog");

  // Stop safely if the expected catalogue elements are missing.
  if (
    !productList ||
    !searchInput ||
    !categoryList ||
    !productCount ||
    !noResults
  ) {
    console.error("Sahihi catalogue could not initialise.");
    return;
  }

  let selectedCategory = "all";
  let searchTerm = "";

  // -----------------------------------------
  // FORMAT KENYAN SHILLING PRICES
  // -----------------------------------------

  function formatPrice(price) {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0
    }).format(price);
  }

  // -----------------------------------------
  // CREATE AN ELEMENT SAFELY
  // -----------------------------------------

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  // -----------------------------------------
  // CREATE PRODUCT CARD
  // -----------------------------------------

  function createProductCard(product) {
    const card = createElement("article", "product-card");

    const imageArea = createElement("div", "product-image");
    imageArea.setAttribute("role", "img");
    imageArea.setAttribute(
      "aria-label",
      "Illustrative symbol for " + product.name
    );
    imageArea.textContent = product.icon;

    const info = createElement("div", "product-info");

    const badge = createElement("span", "demo-badge", "Sample listing");

    const category = createElement(
      "span",
      "product-category",
      product.categoryLabel
    );

    const name = createElement("h3", "", product.name);

    const description = createElement(
      "p",
      "product-description",
      product.description
    );

    const price = createElement(
      "p",
      "product-price",
      formatPrice(product.price)
    );

    const button = createElement(
      "button",
      "product-details-button",
      "View product details"
    );

    button.type = "button";

    button.addEventListener("click", function () {
      openProductDetails(product);
    });

    info.append(
      badge,
      category,
      name,
      description,
      price,
      button
    );

    card.append(imageArea, info);

    return card;
  }

  // -----------------------------------------
  // FILTER PRODUCTS
  // -----------------------------------------

  function getFilteredProducts() {
    return products.filter(function (product) {
      const matchesCategory =
        selectedCategory === "all" ||
        product.category === selectedCategory;

      const searchableText = [
        product.name,
        product.categoryLabel,
        product.description
      ].join(" ").toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }

  // -----------------------------------------
  // DISPLAY PRODUCTS
  // -----------------------------------------

  function renderProducts() {
    const filteredProducts = getFilteredProducts();

    productList.replaceChildren();

    filteredProducts.forEach(function (product) {
      productList.appendChild(createProductCard(product));
    });

    const count = filteredProducts.length;

    productCount.textContent =
      count + (count === 1 ? " sample product" : " sample products");

    noResults.hidden = count !== 0;
  }

  // -----------------------------------------
  // SEARCH
  // -----------------------------------------

  searchInput.addEventListener("input", function () {
    searchTerm = searchInput.value.trim().toLowerCase();
    renderProducts();
  });

  // -----------------------------------------
  // CATEGORY FILTERS
  // -----------------------------------------

  const categoryButtons = categoryList.querySelectorAll(
    "[data-category]"
  );

  categoryButtons.forEach(function (button) {
    button.setAttribute(
      "aria-pressed",
      button.dataset.category === "all" ? "true" : "false"
    );

    button.addEventListener("click", function () {
      selectedCategory = button.dataset.category;

      categoryButtons.forEach(function (otherButton) {
        const isActive =
          otherButton.dataset.category === selectedCategory;

        otherButton.classList.toggle("active", isActive);
        otherButton.setAttribute(
          "aria-pressed",
          isActive ? "true" : "false"
        );
      });

      renderProducts();
    });
  });

  // -----------------------------------------
  // PRODUCT DETAILS
  // -----------------------------------------

  function openProductDetails(product) {
    if (!productDialog || !productDetails) {
      return;
    }

    productDetails.replaceChildren();

    const title = createElement("h2", "", product.name);

    const category = createElement(
      "p",
      "product-category",
      product.categoryLabel
    );

    const price = createElement(
      "strong",
      "product-price",
      formatPrice(product.price)
    );

    const description = createElement(
      "p",
      "",
      product.details
    );

    const sellerHeading = createElement(
      "h3",
      "",
      "Seller information"
    );

    const seller = createElement(
      "p",
      "",
      product.seller
    );

    const notice = createElement(
      "p",
      "dialog-demo-note",
      "DEMONSTRATION ONLY: This is a sample product, not a real offer. It cannot be purchased. Price, seller, stock and delivery details have not been verified."
    );

    productDetails.append(
      title,
      category,
      price,
      description,
      sellerHeading,
      seller,
      notice
    );

    if (typeof productDialog.showModal === "function") {
      productDialog.showModal();
    } else {
      productDialog.setAttribute("open", "");
    }
  }

  // -----------------------------------------
  // CLOSE PRODUCT DETAILS
  // -----------------------------------------

  if (closeDialog && productDialog) {
    closeDialog.addEventListener("click", function () {
      if (typeof productDialog.close === "function") {
        productDialog.close();
      } else {
        productDialog.removeAttribute("open");
      }
    });
  }

  // Close when the user clicks outside the dialog.
  if (productDialog) {
    productDialog.addEventListener("click", function (event) {
      if (event.target === productDialog) {
        productDialog.close();
      }
    });
  }

  // -----------------------------------------
  // FOOTER COPYRIGHT YEAR
  // -----------------------------------------

  const copyright = document.querySelector(".copyright");

  if (copyright) {
    copyright.textContent =
      "© " + new Date().getFullYear() +
      " Sahihi. All rights reserved.";
  }

  // -----------------------------------------
  // INITIALISE CATALOGUE
  // -----------------------------------------

  renderProducts();

  console.log("Sahihi product catalogue is ready.");
});
