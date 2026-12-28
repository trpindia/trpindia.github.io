/* script.js - TRP Electronics Single File for Shop + Cart + Projects Pages */
document.addEventListener("DOMContentLoaded", () => {

/* ---------- 1. DARK MODE TOGGLE (DESKTOP + MOBILE SAFE SYNC) ---------- */
  const toggleBtn = document.getElementById("darkModeToggle");
  const mobileToggleBtn = document.getElementById("mobileDarkModeToggle");
  const body = document.body;

  function updateThemeDisplay(isDark) {
    if (isDark) {
      body.classList.add("dark-mode");
      // Desktop par poora naam hi rahega
      if (toggleBtn) toggleBtn.textContent = "☀ Light Mode";
      // Mobile drawer me sirf icon dikhega
      if (mobileToggleBtn) mobileToggleBtn.textContent = "☀";
    } else {
      body.classList.remove("dark-mode");
      // Desktop par poora naam hi rahega
      if (toggleBtn) toggleBtn.textContent = "🌙 Dark Mode";
      // Mobile drawer me sirf icon dikhega
      if (mobileToggleBtn) mobileToggleBtn.textContent = "🌙";
    }
  }

  // Initial check on page load
  updateThemeDisplay(localStorage.getItem("theme") === "dark");
  // Mobile Back Button Safe:
  window.addEventListener("pageshow", () => {
    updateThemeDisplay(localStorage.getItem("theme") === "dark");
  });

  function handleThemeToggle() {
    body.classList.toggle("dark-mode");
    const isDark = body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateThemeDisplay(isDark);
  }

  // Dono buttons par click listener (Desktop & Mobile alag-alag trigger honge)
  toggleBtn?.addEventListener("click", handleThemeToggle);
  mobileToggleBtn?.addEventListener("click", handleThemeToggle);

  /* ---------- 2. IMAGE LOAD EFFECT ---------- */
  document.querySelectorAll(".product-card img, .project-card img").forEach(img => {
    if (img.complete) img.classList.add("loaded");
    else img.addEventListener("load", () => img.classList.add("loaded"));
  });

  /* ---------- 3. LOGO HOVER EFFECTS ---------- */
  const logo = document.getElementById("logo");
  if (logo) {
    const text = logo.textContent.trim();
    logo.innerHTML = "";
    text.split("").forEach(ch => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.display = "inline-block";
      s.style.transition = "transform .25s, text-shadow .25s, color .25s";
      logo.appendChild(s);
    });

    const pop = new Audio("Data Files/pop.mp3");
    logo.addEventListener("mouseenter", () => {
      pop.currentTime = 0;
      pop.play().catch(()=>{});
      logo.querySelectorAll("span").forEach((sp, i) => {
        setTimeout(() => {
          sp.classList.add("glow");
          setTimeout(() => sp.classList.remove("glow"), 350);
        }, i * 55);
      });
    });
  }

  /* ---------- 4. SHARED CART STORAGE GLOBAL LOGIC ---------- */
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const deliveryCharge = 69;
  const freeDeliveryLimit = 699;

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateHeaderCount();
  }

function updateHeaderCount() {
    const qty = cart.reduce((s, i) => s + (i.qty || 0), 0);
    document.querySelectorAll(".cart-count-val").forEach(el => {
      el.textContent = qty;
    });
  }
  updateHeaderCount();

  /* ---------- 5. COMPONENTS.HTML: ADD TO CART BEHAVIOR ---------- */
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("add-cart")) {
      const btn = e.target;
      let name = btn.dataset.name;
      let price = parseFloat(btn.dataset.price);

      if (!name || isNaN(price)) {
        name = document.getElementById("modalTitle")?.textContent;
        const modalBtn = document.getElementById("modalAddCart");
        price = parseFloat(modalBtn?.dataset.price || "0");
      }

      if (!name || isNaN(price)) return;

      const found = cart.find(x => x.name === name);
      if (found) {
        found.qty++;
      } else {
        const productCard = btn.closest('.product-card');
        const imgUrl = productCard?.querySelector('img')?.src || document.getElementById("modalImg")?.src || 'images/all.png';
        cart.push({ name, price, qty: 1, image: imgUrl, img: imgUrl });
      }
      
      saveCart();
      showCartAlert(name);

      const modal = document.getElementById("product-modal");
      if (modal) modal.classList.remove("active");
    }
  });

  function showCartAlert(productName) {
    const alertBox = document.getElementById("cart-alert");
    if (alertBox) {
      alertBox.innerText = `✅ "${productName}" added to your cart`;
      alertBox.classList.add("show");
      setTimeout(() => {
        alertBox.classList.remove("show");
      }, 2500);
    } else {
      alert(`✅ "${productName}" added to your cart`);
    }
  }

  /* ---------- 6. EXPAND POPUP MODAL LOGIC ---------- */
  const modal = document.getElementById("product-modal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const modalDatasheet = document.getElementById("modalDatasheet");
  const modalAddCart = document.getElementById("modalAddCart");
  const closeModal = document.getElementById("closeModal");

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("expand-btn")) {
      const card = e.target.closest(".product-card");
      if (!card) return;

      const title = card.querySelector("h3")?.textContent || "Component";
      const priceText = card.querySelector("p")?.textContent || "₹0";
      const imgSrc = card.querySelector("img")?.src || "images/all.png";
      const addCartBtn = card.querySelector(".add-cart");
      const priceVal = addCartBtn?.dataset.price || "0";

      const desc = card.dataset.desc || `High quality ${title} component for electronics DIY projects, circuit designing, and testing.`;
      const datasheet = card.dataset.datasheet || `datasheets/${title.toLowerCase().replace(/[^a-z0-9]/g, "-")}.pdf`;

      if (modalImg) modalImg.src = imgSrc;
      if (modalTitle) modalTitle.textContent = title;
      if (modalPrice) modalPrice.textContent = priceText;
      if (modalDesc) modalDesc.innerHTML = `<strong>Description:</strong> ${desc}`;
      if (modalDatasheet) modalDatasheet.href = datasheet;
      if (modalAddCart) {
        modalAddCart.dataset.name = title;
        modalAddCart.dataset.price = priceVal;
      }

      if (modal) modal.classList.add("active");
    }
  });

  closeModal?.addEventListener("click", () => {
    modal?.classList.remove("active");
  });

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("active");
  });

  /* ---------- 7. COMPONENTS.HTML: SEARCH & EXPANDING INPUT HANDLER ---------- */
  if (!document.body.classList.contains("components-page")) {
    const searchInput = document.getElementById("componentSearch");
    const searchClearBtn = document.getElementById("searchClearBtn");
    const productCards = Array.from(document.querySelectorAll(".product-card"));
    let activeCategory = "all";

    function applyFilters() {
      const q = (searchInput?.value || "").toLowerCase().trim();
      
      if (searchInput) {
        if (q.length > 0) {
          searchInput.classList.add("has-text");
          if (searchClearBtn) searchClearBtn.style.display = "block";
        } else {
          if (document.activeElement !== searchInput) {
            searchInput.classList.remove("has-text");
          }
          if (searchClearBtn) searchClearBtn.style.display = "none";
        }
      }

      productCards.forEach(card => {
        const cat = (card.dataset.category || "").toLowerCase();
        const name = (card.querySelector("h3")?.textContent || "").toLowerCase();
        const keywords = (card.dataset.keywords || "").toLowerCase();
        const matchesCategory = (activeCategory === "all") || (cat === activeCategory.toLowerCase());
        const matchesSearch = !q || name.includes(q) || keywords.includes(q);
        card.style.display = (matchesCategory && matchesSearch) ? "" : "none";
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
      searchInput.addEventListener("focus", () => searchInput.classList.add("has-text"));
      searchInput.addEventListener("blur", () => {
        if (!searchInput.value.trim()) {
          searchInput.classList.remove("has-text");
        }
      });
    }

    searchClearBtn?.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        applyFilters();
        searchInput.focus();
      }
    });

    document.querySelectorAll(".category-menu-new .cat-item").forEach(li => {
      li.addEventListener("click", () => {
        document.querySelectorAll(".category-menu-new .cat-item").forEach(x => x.classList.remove("active"));
        li.classList.add("active");
        activeCategory = li.dataset.cat || "all";
        applyFilters();
      });
    });
  }

  /* ---------- 8. CART.HTML: RENDER CART & RAZORPAY SYSTEM ---------- */
  if (document.body.classList.contains("cart-page")) {
    const itemsContainer = document.getElementById("cart-items-list");
    const summarySubtotal = document.getElementById("summary-subtotal");
    const summaryDelivery = document.getElementById("summary-delivery");
    const summaryTotal = document.getElementById("summary-total");
    const orderNow = document.getElementById("orderNow");

    function renderCart() {
      if (!itemsContainer) return;
      itemsContainer.innerHTML = "";
      let subtotal = 0;
      
      if (cart.length === 0) {
        itemsContainer.innerHTML = "<p>Your cart is empty. <a href='eshop/'>Continue shopping</a></p>";
      } else {
        cart.forEach((it, idx) => {
          subtotal += it.price * it.qty;
          const row = document.createElement("div");
          row.className = "cart-row";
          row.innerHTML = `
          <img src="${it.image || it.img || ''}" alt="${it.name}" style="width:50px; height:50px; object-fit:contain; background:#fff; border-radius:6px; padding:2px;">
          <div class="info">
              <h4>${it.name}</h4>
              <p>₹${it.price} each</p>
            </div>
            <div class="controls">
              <input class="qty-input" data-i="${idx}" type="number" min="1" value="${it.qty}">
              <button class="remove-btn" data-i="${idx}">Remove</button>
            </div>
          `;
          itemsContainer.appendChild(row);
        });
      }

      const delivery = subtotal >= freeDeliveryLimit || subtotal === 0 ? 0 : deliveryCharge;
      if (summarySubtotal) summarySubtotal.textContent = `Subtotal: ₹${subtotal}`;
      if (summaryDelivery) summaryDelivery.textContent = `Delivery: ₹${delivery}`;
      if (summaryTotal) summaryTotal.textContent = `Total: ₹${subtotal + delivery}`;

      document.querySelectorAll(".qty-input").forEach(inp => {
        inp.onchange = (e) => {
          const i = parseInt(e.target.dataset.i, 10);
          const v = Math.max(1, parseInt(e.target.value, 10) || 1);
          cart[i].qty = v;
          saveCart();
          renderCart();
        };
      });

      document.querySelectorAll(".remove-btn").forEach(b => {
        b.onclick = (e) => {
          const i = parseInt(e.target.dataset.i, 10);
          cart.splice(i, 1);
          saveCart();
          renderCart();
        };
      });
    }

    renderCart();

    orderNow?.addEventListener("click", (e) => {
      e.preventDefault();

      if (cart.length === 0) return alert("❌ Add products first.");
      
      const name = document.getElementById("name")?.value.trim();
      const address = document.getElementById("address")?.value.trim();
      const pincode = document.getElementById("pincode")?.value.trim();
      const phone = document.getElementById("phone")?.value.trim();

      if (!name || !address || !pincode || !phone) {
        return alert("❌ Please fill all delivery details.");
      }

      if (phone.length !== 10 || !/^[6-9][0-9]{9}$/.test(phone)) {
        alert("❌ Enter a valid 10-digit Indian mobile number.");
        document.getElementById("phone")?.focus();
        return;
      }

      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const delivery = subtotal >= freeDeliveryLimit ? 0 : deliveryCharge;
      const totalAmount = subtotal + delivery;
      const amountInPaise = totalAmount * 100;

      var options = {
        "key": "rzp_live_T9fdcBxIRGP1MY",
        "amount": amountInPaise,
        "currency": "INR",
        "name": "TRP Electronics",
        "description": "Components Purchase",
        "image": "images/logo.png",
          "handler": async function (response) {
          if (typeof window.recordVerifiedOrder === "function") {
            await window.recordVerifiedOrder(response.razorpay_payment_id, name, phone, totalAmount);
          }
          alert(`🎉 Payment Successful! Payment ID: ${response.razorpay_payment_id}`);

          const orderText = cart.map(i => `• ${i.name} - ₹${i.price} x ${i.qty}`).join("\n");
          const msg = `🧾 *New Verified Order*\n*Payment ID:* ${response.razorpay_payment_id}\n--------------------\n${orderText}\n--------------------\n*Delivery:* ₹${delivery}\n*Total Paid:* ₹${totalAmount}\n\n👤 *Name:* ${name}\n🏠 *Address:* ${address}\n📮 *Pincode:* ${pincode}\n📞 *Phone:* ${phone}`;
          
          cart = [];
          saveCart();
          renderCart();

          window.location.href = `https://api.whatsapp.com/send?phone=919115603213&text=${encodeURIComponent(msg)}`;
        },
        "prefill": {
          "name": name,
          "contact": phone
        },
        "theme": {
          "color": "#0052FF"
        }
      };

      try {
        var rzp1 = new Razorpay(options);
        rzp1.open();
      } catch (err) {
        alert("❌ Razorpay Open Error: " + err.message + "\nCheck Key ID configuration.");
      }
    });
  }

  /* ---------- CART PAGE NAVIGATION HISTORY REPLACEMENT ---------- */
if (window.location.pathname.includes("cart.html") || document.body.classList.contains("cart-page")) {
  document.querySelectorAll("header nav a, .drawer-links-wrap a, #logo").forEach(link => {
    link.addEventListener("click", (e) => {
      const destination = link.getAttribute("href");
      if (destination && !destination.startsWith("#")) {
        e.preventDefault();
        // window.location.replace se Cart page browser history se erase ho jata hai
        window.location.replace(destination);
      }
    });
  });
}

/* ---------- 9. MOBILE DRAWER: SCROLL AUTO-CLOSE & BACK SAFE ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const menuOverlay = document.getElementById("menuOverlay");
  const drawerCloseBtn = document.getElementById("drawerCloseBtn");

  function closeMobileDrawer() {
    mobileMenu?.classList.remove("show");
    menuOverlay?.classList.remove("show");
  }

  function openMobileDrawer() {
    mobileMenu?.classList.add("show");
    menuOverlay?.classList.add("show");
  }

  // 3-lines menu toggle (sirf mobile par click hoga)
  menuToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (mobileMenu?.classList.contains("show")) {
      closeMobileDrawer();
    } else {
      openMobileDrawer();
    }
  });

  // Drawer ke andar close button tap se band
  drawerCloseBtn?.addEventListener("click", closeMobileDrawer);

  // Background overlay par click se band
  menuOverlay?.addEventListener("click", closeMobileDrawer);

  // Agar menu khula hai aur user page scroll kare, toh drawer smooth close ho jaye
  window.addEventListener("scroll", () => {
    if (mobileMenu?.classList.contains("show")) {
      closeMobileDrawer();
    }
  }, { passive: true });

  // Links click hone par band
  mobileMenu?.querySelectorAll(".drawer-link").forEach(a => {
    a.addEventListener("click", closeMobileDrawer);
  });

  // Browser back button par menu band rahe
  window.addEventListener("pageshow", () => {
    closeMobileDrawer();
  });

  // Aapka original About section code
  const aboutHeader = document.querySelector(".about-toggle-header") || document.getElementById("aboutToggle");
  const aboutContent = document.getElementById("aboutContent");
  const aboutArrow = document.querySelector(".about-arrow") || document.getElementById("aboutArrow");

  aboutHeader?.addEventListener("click", () => {
    aboutHeader.classList.toggle("active");
    if (aboutContent) {
      aboutContent.classList.toggle("show");
    }
    if (aboutArrow) {
      aboutArrow.style.transform = aboutHeader.classList.contains("active") ? "rotate(120deg)" : "rotate(0deg)";
    }
  });

  // Aapka original Phone number validation code
  const phoneInput = document.getElementById("phone");
  phoneInput?.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "");
    if (phoneInput.value.length > 10) {
      phoneInput.value = phoneInput.value.slice(0, 10);
    }
  });

  // Mobile drawer me current page ko automatically active karna
  const currentPath = window.location.pathname;
  mobileMenu?.querySelectorAll(".drawer-link").forEach(link => {
    const href = link.getAttribute("href");
    if (
      (href === "index.html" && (currentPath.endsWith("/") || currentPath.endsWith("index.html"))) ||
      (href && href !== "index.html" && currentPath.includes(href.replace("/", "")))
    ) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  /* ---------- 10. PROJECTS PAGE SEARCH & CATEGORY FILTER ---------- */
  if (!document.body.classList.contains("projects-page")) {
     const projectSearchInput = document.getElementById("projectSearch");
  const projectSearchClearBtn = document.getElementById("projectSearchClearBtn");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const projectsContainer = document.querySelector(".project-grid") || document.querySelector(".cards");
  let activeProjectCat = "all";

  function applyProjectFilters() {
    const q = (projectSearchInput?.value || "").toLowerCase().trim();

    if (projectSearchInput) {
      if (q.length > 0) {
        projectSearchInput.classList.add("has-text");
        if (projectSearchClearBtn) projectSearchClearBtn.style.display = "block";
      } else {
        if (document.activeElement !== projectSearchInput) {
          projectSearchInput.classList.remove("has-text");
        }
        if (projectSearchClearBtn) projectSearchClearBtn.style.display = "none";
      }
    }

    let totalVisibleProjects = 0;

    projectCards.forEach(card => {
      const cardCategory = (card.getAttribute("data-category") || "").toLowerCase().trim();
      const selectedCategory = activeProjectCat.toLowerCase().trim();

      const title = (card.querySelector("h3")?.textContent || "").toLowerCase();
      const desc = (card.querySelector("p")?.textContent || "").toLowerCase();
      const keywords = (card.getAttribute("data-keywords") || "").toLowerCase();

      // "All" par sabhi dikhenge, varna exact category match hogi
      const matchesCategory = (selectedCategory === "all" || selectedCategory === "" || cardCategory === selectedCategory);
      const matchesSearch = !q || title.includes(q) || desc.includes(q) || keywords.includes(q);

      // setProperty se Mobile aur Desktop dono par 100% force hide/show hoga
      if (matchesCategory && matchesSearch) {
        card.style.removeProperty("display");
        totalVisibleProjects++;
      } else {
        card.style.setProperty("display", "none", "important");
      }
    });

    // 🔍 Empty State Notification (Jab koi project match na ho)
    let emptyNotice = document.getElementById("projectEmptyNotice");
    if (totalVisibleProjects === 0) {
      if (!emptyNotice && projectsContainer) {
        emptyNotice = document.createElement("div");
        emptyNotice.id = "projectEmptyNotice";
        emptyNotice.className = "no-results-box";
        emptyNotice.innerHTML = `
          <div class="no-results-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
          </div>
          <h3>No Projects Found</h3>
          <p>We couldn't find any projects matching your search. Please check the spelling or try different keywords.</p>
          <button type="button" class="no-results-btn" id="resetProjectSearch">Show All Projects</button>
        `;
        projectsContainer.appendChild(emptyNotice);

        document.getElementById("resetProjectSearch")?.addEventListener("click", () => {
          if (projectSearchInput) projectSearchInput.value = "";
          const allBtn = document.querySelector('.category-menu-new [data-cat="all"]') || document.querySelector('.category-menu-new li:first-child');
          allBtn?.click();
        });
      }
    } else {
      emptyNotice?.remove();
    }
  }

  if (projectSearchInput) {
    projectSearchInput.addEventListener("input", applyProjectFilters);
    projectSearchInput.addEventListener("focus", () => projectSearchInput.classList.add("has-text"));
    projectSearchInput.addEventListener("blur", () => {
      if (!projectSearchInput.value.trim()) {
        projectSearchInput.classList.remove("has-text");
      }
    });
  }

  projectSearchClearBtn?.addEventListener("click", () => {
    if (projectSearchInput) {
      projectSearchInput.value = "";
      applyProjectFilters();
      projectSearchInput.focus();
    }
  });

  document.querySelectorAll(".category-menu-new .cat-item").forEach(li => {
    li.addEventListener("click", () => {
      document.querySelectorAll(".category-menu-new .cat-item").forEach(x => x.classList.remove("active"));
      li.classList.add("active");
      activeProjectCat = li.getAttribute("data-cat") || li.getAttribute("data-category") || li.textContent.trim();
      applyProjectFilters();
    });
  });
  }
                        
  /* ---------- 11. CATEGORY SCROLL: DRAG + AUTO-SCROLL TO CENTER ON CLICK ---------- */


  
  (function initCategoryScroll() {
    const container = document.querySelector('.second-center');
    if (!container) return;

    // 1. Mouse wheel se smooth horizontal scroll
    container.addEventListener('wheel', (e) => {
      if (window.innerWidth > 768) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          container.scrollLeft += e.deltaY;
        }
      }
    }, { passive: false });

    // 2. Drag & Swipe to scroll (Left/Right Mouse Drag)
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;

    container.addEventListener('mousedown', (e) => {
      if (window.innerWidth <= 768) return;
      isDown = true;
      hasDragged = false;
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });

    window.addEventListener('mouseup', () => { 
      isDown = false; 
    });

    container.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 4) {
        hasDragged = true; // Drag ho raha hai, click nahi
      }
      e.preventDefault();
      container.scrollLeft = scrollLeft - walk;
    });

    // 3. SYSTEM 2: Click par automatically Center & Reveal hona
    const catItems = container.querySelectorAll('.cat-item');
    catItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        // Agar mouse se drag kar rahe the toh click trigger na ho
        if (hasDragged) return;

        // Container ke center aur item ke center ki exact calculation
        const containerWidth = container.clientWidth;
        const itemLeft = item.offsetLeft;
        const itemWidth = item.offsetWidth;

        // Formula: Click kiya hua item theek center line par aa jaye
        const targetScrollLeft = itemLeft - (containerWidth / 2) + (itemWidth / 2);

        container.scrollTo({
          left: targetScrollLeft,
          behavior: 'smooth'
        });
      });
    });

  })();


 /* ---------- 12. 🛒 GLOBAL CART BADGE SYNC (Fixes Browser Back/Forward bfcache & Mobile Back) ---------- */

function syncCartBadgesFromStorage() {
  try {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const totalQty = cart.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 1), 0);
    document.querySelectorAll(".cart-count-val, #cart-count").forEach(el => {
      el.textContent = totalQty;
    });
  } catch (e) {
    console.error("Cart badge sync error:", e);
  }
}

// Run immediately on script load
syncCartBadgesFromStorage();

// Run when page is restored from Back/Forward cache (mobile back / desktop arrows)
window.addEventListener("pageshow", () => {
  syncCartBadgesFromStorage();
});

// Run when tab becomes visible or focused again
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncCartBadgesFromStorage();
  }
});
window.addEventListener("focus", syncCartBadgesFromStorage);
window.addEventListener("storage", (e) => {
  if (e.key === "cart") syncCartBadgesFromStorage();
});

});
