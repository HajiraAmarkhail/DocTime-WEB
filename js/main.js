document.addEventListener("DOMContentLoaded", () => {
  const page = window.location.pathname.split("/").pop(); // Get current page file name
  const loggedIn = localStorage.getItem("loggedIn"); // Check if user is logged in
  const user = JSON.parse(localStorage.getItem("user")); // Get user info from localStorage

  // =================== SEARCH BAR & AUTOCOMPLETE ===================
  const searchInput = document.getElementById("searchInput");
  const autocompleteResults = document.getElementById("autocompleteResults");
  const searchForm = document.querySelector(".search-form");

  if (searchInput && autocompleteResults && searchForm) {
    autocompleteResults.innerHTML = "";
    autocompleteResults.style.display = "none";

    const doctorsDataSearch = [
      { name: "Salahuddin Siraj", specialty: "Orthopedic" },
      { name: "Ahmad Obaid Mujadidi", specialty: "Neurology" },
      { name: "Maryam Naseri", specialty: "Gynecologist" },
      { name: "Faiz Muhammad Qarshi", specialty: "Pediatrics" },
    ];

    // Show autocomplete suggestions as user types
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      autocompleteResults.innerHTML = "";

      if (!query) {
        autocompleteResults.style.display = "none";
        return;
      }

      const matches = doctorsDataSearch.filter(
        (doc) =>
          doc.name.toLowerCase().includes(query) ||
          doc.specialty.toLowerCase().includes(query)
      );

      if (matches.length === 0) {
        autocompleteResults.style.display = "none";
        return;
      }

      matches.forEach((doc) => {
        const div = document.createElement("div");
        div.className = "autocomplete-item p-2";
        div.textContent = `${doc.name} — ${doc.specialty}`;
        div.addEventListener("click", () => {
          searchInput.value = doc.name;
          autocompleteResults.innerHTML = "";
          autocompleteResults.style.display = "none";
        });
        autocompleteResults.appendChild(div);
      });

      autocompleteResults.style.display = "block";
    });

    // Hide autocomplete when clicking outside
    document.addEventListener("click", (e) => {
      if (
        !searchInput.contains(e.target) &&
        !autocompleteResults.contains(e.target)
      ) {
        autocompleteResults.innerHTML = "";
        autocompleteResults.style.display = "none";
      }
    });

    // Search submit redirects to doctor page with search query
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const searchValue = searchInput.value.trim();
      if (!searchValue) return;
      window.location.href = `doctor.html?search=${encodeURIComponent(
        searchValue
      )}`;
    });
  }

  // =================== LOGIN PAGE ===================
  if (page === "login.html") {
    const loginForm = document.getElementById("loginForm");
    const errorMessage = document.getElementById("errorMessage");

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        // Hardcoded login for demo purposes
        if (email === "hajira@example.com" && password === "12345") {
          const userData = { name: "Hajira" };
          localStorage.setItem("loggedIn", "true");
          localStorage.setItem("user", JSON.stringify(userData));
          window.location.href = "index.html";
        } else {
          errorMessage.classList.remove("d-none");
          setTimeout(() => errorMessage.classList.add("d-none"), 3000);
        }
      });
    }
  }

  // =================== NAVBAR LOGIN/PROFILE UPDATE (ALL PAGES) ===================
  const nav = document.querySelector(".navbar-nav");
  const loginLink = nav?.querySelector('a.nav-link[href="login.html"]');
  const profileLink = nav?.querySelector('a.nav-link[href="profile.html"]');
  const logoutBtn = document.getElementById("logoutBtn");
  const userName = document.getElementById("userName");

  // Update navbar links depending on login status
  if (loggedIn && user) {
    if (loginLink) {
      loginLink.textContent = "Profile";
      loginLink.href = "profile.html";
    }
    if (userName) userName.textContent = user.name;
    if (logoutBtn) logoutBtn.classList.remove("d-none");
  } else {
    if (loginLink) loginLink.textContent = "Login";
    if (logoutBtn) logoutBtn.classList.add("d-none");
  }

  // Logout button clears session
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("loggedIn");
      localStorage.removeItem("user");
      window.location.reload();
    });
  }

  // =================== INDEX PAGE ===================
  if (page === "index.html") {
    const welcomeAlert = document.getElementById("welcomeAlert");
    if (loggedIn && welcomeAlert) {
      welcomeAlert.classList.remove("d-none");
      welcomeAlert.style.opacity = "0";
      setTimeout(() => {
        welcomeAlert.style.transition =
          "opacity 0.8s ease, transform 0.8s ease";
        welcomeAlert.style.opacity = "1";
        welcomeAlert.style.transform = "translateY(15px)";
      }, 100);

      setTimeout(() => {
        welcomeAlert.style.opacity = "0";
        welcomeAlert.style.transform = "translateY(-10px)";
        setTimeout(() => welcomeAlert.classList.add("d-none"), 1000);
      }, 4000);
    }
  }

  // =================== DOCTOR PAGE ===================
  // =================== DOCTOR PAGE ===================
  if (page === "doctor.html") {
    let doctorsData = [];
    let selectedSpecialty = "";
  
    const spinner = document.getElementById("loadingSpinner"); // Spinner element
    const container = document.querySelector(".doctor-container");
    const noMsg = document.getElementById("no-doctors");
  
    // Show spinner initially
    spinner.style.display = "flex";
  
    fetch("doctors.json")
      .then((res) => res.json())
      .then((data) => {
        doctorsData = data;
        displayDoctors(data);
        // Hide spinner after doctors are loaded
        spinner.style.display = "none";
      })
      .catch((err) => {
        console.error("Error fetching doctors:", err);
        spinner.style.display = "none";
        noMsg.style.display = "block";
        noMsg.textContent = "Failed to load doctors.";
      });
  
    function displayDoctors(data) {
      container.innerHTML = "";
      let anyShown = false;
  
      data.forEach((doctor) => {
        const col = document.createElement("div");
        col.className = "col-lg-4 col-md-6 col-sm-6 mb-4";
        col.innerHTML = `
          <div class="doctor-card text-center p-4" data-specialty="${doctor.specialty}">
            <img src="${doctor.image}" class="doctor-img mb-3" alt="${doctor.name}">
            <h5 class="fw-bold">${doctor.name}</h5>
            <p class="text-primary fw-semibold">${doctor.specialty}</p>
            <p class="text-muted">Experience: ${doctor.experience}</p>
            <p class="text-muted">${doctor.description}</p>
            <p class="text-muted fw-bold text-success">Fees: AFN ${doctor.fees}</p>
            <p class="text-muted">Education: ${doctor.education}</p>
            <div class="d-flex justify-content-center gap-2 mt-3">
              <button class="btn-book" onclick="bookAppointment('${doctor.name}','${doctor.specialty}','${doctor.timing}','${doctor.fees}')">Book</button>
              <button class="btn-profile" onclick="seeProfile('${doctor.id}')">See Profile</button>
            </div>
          </div>
        `;
        container.appendChild(col);
        anyShown = true;
      });
  
      noMsg.style.display = anyShown ? "none" : "block";
    }

  // Filter doctors by search input or selected specialty with spinner
  function filterDoctors() {
    const search = document.getElementById("search-doctor").value.toLowerCase();

    // Show spinner while filtering
    loading.style.display = "block";
    setTimeout(() => {
      const filtered = doctorsData.filter((d) => {
        const matchesName = d.name.toLowerCase().includes(search);
        const matchesSpecialty = d.specialty.toLowerCase().includes(search);
        const matchesSelected = selectedSpecialty
          ? d.specialty.toLowerCase() === selectedSpecialty.toLowerCase()
          : true;
        return (matchesName || matchesSpecialty) && matchesSelected;
      });

      loading.style.display = "none"; // hide spinner after filter
      displayDoctors(filtered);
    }, 300); // small delay to simulate loading effect
  }

  // Allow filtering by specialty from buttons
  window.filterBySpecialty = (spec) => {
    selectedSpecialty = spec;
    filterDoctors();
  };

  // Redirect to doctor profile page
  window.seeProfile = (id) => {
    window.location.href = `doctor-profile.html?id=${id}`;
  };

  // Book appointment and save doctor info in localStorage
  window.bookAppointment = (name, specialty, timing, fee) => {
    const selectedDoctor = { name, specialty, timing, fee };
    localStorage.setItem("selectedDoctor", JSON.stringify(selectedDoctor));
    window.location.href = "appointment.html";
  };
}


  // =================== DOCTOR PROFILE PAGE ===================
  if (page === "doctor-profile.html") {
    const doctorId = new URLSearchParams(window.location.search).get("id");

    fetch("doctors.json")
      .then((res) => res.json())
      .then((data) => {
        const doctor = data.find((d) => d.id == doctorId);
        if (!doctor) {
          alert("Doctor not found!");
          window.location.href = "doctor.html";
          return;
        }

        // Fill doctor profile info dynamically
        document.getElementById("doctor-img").src = doctor.image;
        document.getElementById("doctor-name").textContent = doctor.name;
        document.getElementById("doctor-specialty").textContent = doctor.specialty;
        document.getElementById("doctor-fees").textContent = `Fees: AFN ${doctor.fees}`;
        document.getElementById("doctor-description").textContent = doctor.description;
        document.getElementById("doctor-experience").textContent = doctor.experience;
        document.getElementById("doctor-education").textContent = doctor.education || "N/A";

        // Doctor timings
        const timingList = document.getElementById("doctor-timings");
        timingList.innerHTML = "";
        doctor.timing.split(",").map((t) => t.trim()).forEach((t) => {
          const li = document.createElement("li");
          li.textContent = t;
          timingList.appendChild(li);
        });

        // Contact info
        document.getElementById("doctor-email").textContent = doctor.email || "Not provided";
        document.getElementById("doctor-phone").textContent = doctor.phone || "Not provided";

        // Doctor reviews
        const reviewsDiv = document.getElementById("doctor-reviews");
        reviewsDiv.innerHTML = "";
        if (doctor.reviews && doctor.reviews.length > 0) {
          doctor.reviews.forEach((review) => {
            const reviewCard = document.createElement("div");
            reviewCard.classList.add("review-card", "p-3", "mb-3", "rounded-3", "shadow-sm");
            reviewCard.innerHTML = `
              <div class="d-flex justify-content-between align-items-center mb-2">
                <strong class="text-primary">${review.patient}</strong>
                <small class="text-muted">${review.date}</small>
              </div>
              <p class="mb-1 text-secondary">${review.comment}</p>
              <div class="text-warning small">
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-regular fa-star"></i>
              </div>
            `;
            reviewsDiv.appendChild(reviewCard);
          });
        } else {
          reviewsDiv.innerHTML = `<p class="text-muted fst-italic">No reviews yet.</p>`;
        }

        // Book Appointment Button
        document.getElementById("book-now-btn").addEventListener("click", () => {
          const selectedDoctor = {
            name: doctor.name,
            specialty: doctor.specialty,
            timing: doctor.timing,
            fee: doctor.fees
          };
          localStorage.setItem("selectedDoctor", JSON.stringify(selectedDoctor));
          window.location.href = "appointment.html";
        });
      });
  }

  // =================== APPOINTMENT PAGE ===================
  if (page === "appointment.html") {
    const doctorsData = [
      { name: "Dr. Faiz Muhammad Qarshi", specialty: "Pediatrics", times: ["10:00", "01:00", "03:00"] },
      { name: "Dr. Ahmad Obaid Mujadidi", specialty: "Neurologist", times: ["09:00", "13:00", "16:00"] },
      { name: "Dr. Mahboobullah Shafiq", specialty: "Internal Medicine", times: ["03:00", "07:00"] },
      { name: "Dr. Maryam Naseri", specialty: "Gynecologist", times: ["09:00", "03:00"] },
      { name: "Dr. Salahuddin Siraj", specialty: "Orthopedic", times: ["09:00", "02:00"] },
      { name: "Dr. Abdul Hai Elahi", specialty: "Orthopedic", times: ["08:00", "04:00"] },
    ];

    const doctorSelect = document.getElementById("doctor");
    const timeSelect = document.getElementById("time");
    const appointmentForm = document.getElementById("appointmentForm");
    const dateInput = document.getElementById("date");
    const successPopup = document.getElementById("successPopup");

    // Populate doctor select options
    if (doctorSelect) {
      doctorsData.forEach((doc) => {
        const option = document.createElement("option");
        option.value = doc.name;
        option.textContent = `${doc.name} - ${doc.specialty}`;
        doctorSelect.appendChild(option);
      });

      // Update available times when doctor changes
      doctorSelect.addEventListener("change", function () {
        const selectedDoctor = doctorsData.find((d) => d.name === this.value);
        timeSelect.innerHTML = '<option value="">Select Time</option>';
        if (selectedDoctor) {
          selectedDoctor.times.forEach((time) => {
            const option = document.createElement("option");
            option.value = time;
            option.textContent = time;
            timeSelect.appendChild(option);
          });
        }
      });
    }

    // Preselect doctor if user came from doctor-profile page
    const storedDoctor = JSON.parse(localStorage.getItem("selectedDoctor"));
    if (storedDoctor && doctorSelect) {
      doctorSelect.value = storedDoctor.name;
      timeSelect.innerHTML = '<option value="">Select Time</option>';

      const selectedDoctor = doctorsData.find(d => d.name === storedDoctor.name);
      if (selectedDoctor) {
        selectedDoctor.times.forEach((t) => {
          const option = document.createElement("option");
          option.value = t;
          option.textContent = t;
          timeSelect.appendChild(option);
        });
      } else if (storedDoctor.timing) {
        storedDoctor.timing.split(",").map(t => t.trim()).forEach((t) => {
          const option = document.createElement("option");
          option.value = t;
          option.textContent = t;
          timeSelect.appendChild(option);
        });
      }

      if (timeSelect.options.length > 1) timeSelect.selectedIndex = 1;
      localStorage.removeItem("selectedDoctor");
    }

    // Set minimum date to today
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

    // Appointment form submission
    if (appointmentForm) {
      appointmentForm.addEventListener("submit", function (e) {
        e.preventDefault();

        let selectedDoctor = doctorsData.find(d => d.name === doctorSelect.value);
        if (!selectedDoctor && storedDoctor) selectedDoctor = storedDoctor;
        if (!selectedDoctor) return;

        const newAppointment = {
          name: document.getElementById("name").value,
          email: document.getElementById("email").value,
          doctor: selectedDoctor.name,
          specialty: selectedDoctor.specialty,
          date: dateInput.value,
          time: timeSelect.value,
          reason: document.getElementById("reason").value,
        };

        const appointments = JSON.parse(localStorage.getItem("appointments")) || [];
       appointments.push(newAppointment);
       localStorage.setItem("appointments", JSON.stringify(appointments));

       if (successPopup) {
        successPopup.classList.remove("d-none");
        successPopup.style.opacity = "0";
        successPopup.style.transition = "opacity 0.5s ease";
      
        // Fade in popup
        setTimeout(() => {
          successPopup.style.opacity = "1";
        }, 50);
      
        // Keep popup visible for 2 seconds, then fade out and redirect
        setTimeout(() => {
          successPopup.style.opacity = "0"; // fade out
          setTimeout(() => {
            successPopup.classList.add("d-none");
            appointmentForm.reset();
      
            // Redirect after fade out
            window.location.href = "profile.html";
          }, 500); // wait for fade-out to complete
        }, 2000);
      }
      }) 
    }}
  })      
