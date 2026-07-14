const demoResources = [
  {
    title: "Data Structures Notes",
    resourceType: "Notes",
    uploadedBy: "Rahul",
    fileUrl: "#",
    downloads: 120,
    rating: 4.5
  },
  {
    title: "Operating Systems PYQ 2023",
    resourceType: "PYQ",
    uploadedBy: "Academic Cell",
    fileUrl: "#",
    downloads: 95,
    rating: 4.7
  }
];

const USE_FIREBASE = false;

const demoLostFoundItems = [
  {
    caption: "Found a black wallet",
    category: "Documents",
    location: "Library",
    postedBy: "Security Desk"
  },
  {
    caption: "Lost blue water bottle",
    category: "Bags",
    location: "Canteen",
    postedBy: "Aditi"
  }
];

const demoNotices = [
  {
    title: "MTE Schedule Released",
    description: "Mid-term examination schedule is now available for all departments.",
    type: "exam"
  },
  {
    title: "TechSprint 2026 Finale",
    description: "Final demo rounds begin in the main auditorium at 10:00 AM.",
    type: "event"
  }
];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function login() {
  const name = document.getElementById("name").value.trim();
  const admission = document.getElementById("admission").value.trim();
  const department = document.getElementById("department").value;
  const photoFile = document.getElementById("profile-photo").files[0];

  if (!name || !admission || !department) {
    alert("Please fill all fields");
    return;
  }

  localStorage.setItem("name", name);
  localStorage.setItem("admission", admission);
  localStorage.setItem("department", department);

  if (photoFile) {
    const reader = new FileReader();
    reader.onload = function (event) {
      localStorage.setItem("profilePhoto", event.target.result);
      window.location.href = "profile.html";
    };
    reader.readAsDataURL(photoFile);
    return;
  }

  window.location.href = "profile.html";
}

function saveProfile() {
  const profile = {
    name: localStorage.getItem("name"),
    admission: document.getElementById("admission").value.trim(),
    degree: document.getElementById("degree").value,
    course: document.getElementById("course").value,
    semester: document.getElementById("semester").value
  };

  if (!profile.admission || !profile.degree || !profile.course || !profile.semester) {
    alert("Please fill all profile details");
    return;
  }

  localStorage.setItem("profile", JSON.stringify(profile));
  window.location.href = "dashboard.html";
}

function setCourseOptions(department, branchSelect) {
  const courses = {
    btech: [
      ["cse", "CSE"],
      ["cse-aiml", "CSE (AI-ML)"],
      ["ds", "Data Science"],
      ["ece", "ECE"],
      ["me", "ME"]
    ],
    law: [
      ["llb", "LLB"],
      ["llm", "LLM"],
      ["ba-llb", "BA LLB"]
    ],
    mba: [
      ["finance", "Finance"],
      ["marketing", "Marketing"],
      ["hr", "HR"]
    ],
    mse: [["mse-general", "MSE General"]],
    other: [["other-course", "Other"]]
  };

  branchSelect.innerHTML = '<option value="">Select Course</option>';
  (courses[department] || []).forEach(([value, label]) => {
    branchSelect.innerHTML += `<option value="${value}">${label}</option>`;
  });
  branchSelect.style.display = courses[department] ? "block" : "none";
}

function initAcademicOptions() {
  const departmentSelect = document.getElementById("department-select");
  const branchSelect = document.getElementById("branch-select");
  const semesterSelect = document.getElementById("semester-select");
  const resourceTypeSelect = document.getElementById("resource-type-select");
  const examTypeSelect = document.getElementById("exam-type-select");
  const getResourcesBtn = document.getElementById("get-resources-btn");

  if (!departmentSelect) return;

  departmentSelect.addEventListener("change", function () {
    setCourseOptions(this.value, branchSelect);
    semesterSelect.style.display = "none";
  });

  branchSelect.addEventListener("change", function () {
    semesterSelect.style.display = this.value ? "block" : "none";
  });

  resourceTypeSelect.addEventListener("change", function () {
    examTypeSelect.style.display = this.value === "pyqs" ? "block" : "none";
  });

  getResourcesBtn.addEventListener("click", async function () {
    const department = departmentSelect.value;
    const branch = branchSelect.value;
    const semester = semesterSelect.value;
    const resourceType = resourceTypeSelect.value;
    const examType = examTypeSelect.value;

    if (!department || !branch || !semester || !resourceType) {
      alert("Please select all options");
      return;
    }

    if (resourceType === "pyqs" && !examType) {
      alert("Please select exam type for PYQs");
      return;
    }

    try {
      const results = await fetchResources(department, branch, semester, resourceType, examType);
      displayResources(results);
    } catch (error) {
      console.error("Error fetching resources:", error);
      displayResources(demoResources);
    }
  });
}

async function fetchResources(department, branch, semester, resourceType, examType) {
  if (!USE_FIREBASE) return demoResources;

  const { db, isFirebaseConfigured } = await import("./firebase.js");
  if (!isFirebaseConfigured) return demoResources;

  const { collection, query, where, getDocs } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");

  const filters = [
    where("department", "==", department),
    where("branch", "==", branch),
    where("semester", "==", semester)
  ];

  if (resourceType === "notes") {
    filters.push(where("resourceType", "==", "notes"));
  } else {
    filters.push(where("examinationType", "==", examType));
  }

  const snapshot = await getDocs(query(collection(db, "notesAndPYQs"), ...filters));
  const results = [];
  snapshot.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));
  return results;
}

function displayResources(resources) {
  const grid = document.querySelector(".grid");
  grid.innerHTML = "";

  if (!resources.length) {
    grid.innerHTML = '<p class="empty-state">No resources found.</p>';
    return;
  }

  resources.forEach((resource) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h4>${escapeHtml(resource.title)}</h4>
      <p>${escapeHtml(resource.resourceType)} - Uploaded by ${escapeHtml(resource.uploadedBy)}</p>
      <small>Rating ${escapeHtml(resource.rating || 4.5)} | ${escapeHtml(resource.downloads || 100)} downloads</small>
      <a href="${escapeHtml(resource.fileUrl || "#")}" target="_blank">Download</a>
    `;
    grid.appendChild(card);
  });
}

function initLostFound() {
  const postBtn = document.getElementById("post-item-btn");
  const searchBtn = document.getElementById("search-btn");
  const searchQuery = document.getElementById("search-query");

  if (!postBtn) return;

  postBtn.addEventListener("click", async function () {
    const caption = document.getElementById("item-caption").value.trim();
    const imageFile = document.getElementById("item-image").files[0];
    const category = document.getElementById("item-category").value;
    const location = document.getElementById("item-location").value;

    if (!caption || !category || !location) {
      alert("Please fill all fields");
      return;
    }

    try {
      await postLostItem(caption, imageFile, category, location);
      alert("Item posted successfully");
      loadItems();
    } catch (error) {
      console.error("Error posting item:", error);
      alert("Failed to post item");
    }
  });

  searchBtn.addEventListener("click", async function () {
    const query = searchQuery.value.trim();
    if (!query) {
      alert("Enter a search query");
      return;
    }

    try {
      displaySuggestions(await getGeminiSuggestions(query));
      displayItems(await searchItems(query));
    } catch (error) {
      console.error("Error searching:", error);
      alert("Search failed");
    }
  });

  loadItems();
}

async function postLostItem(caption, imageFile, category, location) {
  if (!USE_FIREBASE) {
    const savedItems = JSON.parse(localStorage.getItem("lostFoundItems") || "[]");
    savedItems.unshift({
      caption,
      category,
      location,
      postedBy: localStorage.getItem("name") || "Demo User"
    });
    localStorage.setItem("lostFoundItems", JSON.stringify(savedItems));
    return;
  }

  const { db, storage, isFirebaseConfigured } = await import("./firebase.js");

  if (!isFirebaseConfigured) {
    const savedItems = JSON.parse(localStorage.getItem("lostFoundItems") || "[]");
    savedItems.unshift({
      caption,
      category,
      location,
      postedBy: localStorage.getItem("name") || "Demo User"
    });
    localStorage.setItem("lostFoundItems", JSON.stringify(savedItems));
    return;
  }

  const { collection, addDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");
  const { ref, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js");

  let imageUrl = "";
  if (imageFile) {
    const storageRef = ref(storage, `lostfound/${Date.now()}_${imageFile.name}`);
    await uploadBytes(storageRef, imageFile);
    imageUrl = await getDownloadURL(storageRef);
  }

  await addDoc(collection(db, "lostfound"), {
    caption,
    imageUrl,
    category,
    location,
    postedBy: localStorage.getItem("name") || "Anonymous",
    timestamp: serverTimestamp()
  });
}

async function loadItems() {
  displayItems(await searchItems(""));
}

async function searchItems(query) {
  if (!USE_FIREBASE) {
    const savedItems = JSON.parse(localStorage.getItem("lostFoundItems") || "[]");
    return [...savedItems, ...demoLostFoundItems].filter((item) =>
      !query || item.caption.toLowerCase().includes(query.toLowerCase())
    );
  }

  const { db, isFirebaseConfigured } = await import("./firebase.js");

  if (!isFirebaseConfigured) {
    const savedItems = JSON.parse(localStorage.getItem("lostFoundItems") || "[]");
    return [...savedItems, ...demoLostFoundItems].filter((item) =>
      !query || item.caption.toLowerCase().includes(query.toLowerCase())
    );
  }

  const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");
  const snapshot = await getDocs(collection(db, "lostfound"));
  const results = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    if (!query || data.caption.toLowerCase().includes(query.toLowerCase())) {
      results.push({ id: doc.id, ...data });
    }
  });
  return results;
}

function displayItems(items) {
  const grid = document.getElementById("items-grid");
  grid.innerHTML = "";

  if (!items.length) {
    grid.innerHTML = '<p class="empty-state">No matching items found.</p>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${item.imageUrl ? `<img src="${escapeHtml(item.imageUrl)}" alt="Lost or found item" class="item-photo">` : ""}
      <h4>${escapeHtml(item.caption)}</h4>
      <p>Category: ${escapeHtml(item.category)} | Location: ${escapeHtml(item.location)}</p>
      <p>Posted by: ${escapeHtml(item.postedBy || "Anonymous")}</p>
      <button>Contact</button>
    `;
    grid.appendChild(card);
  });
}

async function getGeminiSuggestions() {
  return [
    "Check near the library help desk",
    "Ask the hostel common area supervisor",
    "Visit the campus lost and found office"
  ];
}

function displaySuggestions(suggestions) {
  const suggestionsDiv = document.getElementById("suggestions");
  suggestionsDiv.innerHTML = `<h4>Suggestions:</h4><ul>${suggestions
    .map((suggestion) => `<li>${escapeHtml(suggestion)}</li>`)
    .join("")}</ul>`;
}

function initNoticeOptions() {
  const departmentSelect = document.getElementById("notice-department-select");
  const branchSelect = document.getElementById("notice-branch-select");
  const filterBtn = document.getElementById("filter-notices-btn");

  if (!departmentSelect) return;

  departmentSelect.addEventListener("change", function () {
    setCourseOptions(this.value, branchSelect);
  });

  filterBtn.addEventListener("click", async function () {
    try {
      displayNotices(await fetchNotices(departmentSelect.value, branchSelect.value));
    } catch (error) {
      console.error("Error fetching notices:", error);
      displayNotices(demoNotices);
    }
  });

  fetchNotices("", "").then(displayNotices).catch(() => displayNotices(demoNotices));
}

async function fetchNotices(department, branch) {
  if (!USE_FIREBASE) return demoNotices;

  const { db, isFirebaseConfigured } = await import("./firebase.js");
  if (!isFirebaseConfigured) return demoNotices;

  const { collection, query, where, getDocs } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");
  let noticeQuery = collection(db, "notices");

  if (department) {
    noticeQuery = query(noticeQuery, where("department", "==", department));
  }

  if (branch) {
    noticeQuery = query(noticeQuery, where("branch", "==", branch));
  }

  const snapshot = await getDocs(noticeQuery);
  const results = [];
  snapshot.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));
  return results;
}

function displayNotices(notices) {
  const examNotices = document.getElementById("exam-notices");
  const events = document.getElementById("events");

  examNotices.innerHTML = "";
  events.innerHTML = "";

  notices.forEach((notice) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<b>${escapeHtml(notice.title)}</b><p>${escapeHtml(notice.description)}</p>`;

    if (notice.type === "exam") {
      examNotices.appendChild(card);
    } else {
      events.appendChild(card);
    }
  });

  if (!examNotices.children.length) {
    examNotices.innerHTML = '<p class="empty-state">No exam notices found.</p>';
  }

  if (!events.children.length) {
    events.innerHTML = '<p class="empty-state">No events found.</p>';
  }
}

document.addEventListener("DOMContentLoaded", function () {
  initAcademicOptions();
  initNoticeOptions();
  initLostFound();
});
