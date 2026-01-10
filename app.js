// LOGIN
function login() {
  const name = document.getElementById("name").value;
  const admission = document.getElementById("admission").value;
  const department = document.getElementById("department").value;
  const photoFile = document.getElementById("profile-photo").files[0];

  if (!name || !admission || !department) {
    alert("Please fill all fields");
    return;
  }

  // Store basic info
  localStorage.setItem("name", name);
  localStorage.setItem("admission", admission);
  localStorage.setItem("department", department);

  // Handle photo upload if provided
  if (photoFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      localStorage.setItem("profilePhoto", e.target.result);
      window.location.href = "profile.html";
    };
    reader.readAsDataURL(photoFile);
  } else {
    window.location.href = "profile.html";
  }
}

// SAVE PROFILE
function saveProfile() {
  const profile = {
    name: localStorage.getItem("name"),
    admission: document.getElementById("admission").value,
    degree: document.getElementById("degree").value,
    course: document.getElementById("course").value,
    semester: document.getElementById("semester").value
  };

  if (
    !profile.admission ||
    !profile.degree ||
    !profile.course ||
    !profile.semester
  ) {
    alert("Please fill all profile details");
    return;
  }

  localStorage.setItem("profile", JSON.stringify(profile));
  window.location.href = "dashboard.html";
}

// ACADEMIC VAULT FUNCTIONS
function initAcademicOptions() {
  const departmentSelect = document.getElementById('department-select');
  const branchSelect = document.getElementById('branch-select');
  const semesterSelect = document.getElementById('semester-select');
  const resourceTypeSelect = document.getElementById('resource-type-select');
  const examTypeSelect = document.getElementById('exam-type-select');
  const getResourcesBtn = document.getElementById('get-resources-btn');

  if (!departmentSelect) return; // Not on academic page

  // Department change
  departmentSelect.addEventListener('change', function() {
    const department = this.value;
    branchSelect.innerHTML = '<option value="">Select Course</option>';
    semesterSelect.style.display = 'none';
    if (department === 'btech') {
      branchSelect.innerHTML += '<option value="cse">CSE</option><option value="cse-aiml">CSE (AI-ML)</option><option value="ds">Data Science</option><option value="ece">ECE</option><option value="me">ME</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'law') {
      branchSelect.innerHTML += '<option value="llb">LLB</option><option value="llm">LLM</option><option value="ba-llb">BA LLB</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'mba') {
      branchSelect.innerHTML += '<option value="finance">Finance</option><option value="marketing">Marketing</option><option value="hr">HR</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'mse') {
      branchSelect.innerHTML += '<option value="mse-general">MSE General</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'other') {
      branchSelect.innerHTML += '<option value="other-course">Other</option>';
      branchSelect.style.display = 'block';
    }
  });

  // Branch change
  branchSelect.addEventListener('change', function() {
    if (this.value) {
      semesterSelect.style.display = 'block';
    } else {
      semesterSelect.style.display = 'none';
    }
  });

  // Resource type change
  resourceTypeSelect.addEventListener('change', function() {
    if (this.value === 'pyqs') {
      examTypeSelect.style.display = 'block';
    } else {
      examTypeSelect.style.display = 'none';
    }
  });

  // Get resources
  getResourcesBtn.addEventListener('click', async function() {
    const department = departmentSelect.value;
    const branch = branchSelect.value;
    const semester = semesterSelect.value;
    const resourceType = resourceTypeSelect.value;
    const examType = examTypeSelect.value;

    if (!department || !branch || !semester || !resourceType) {
      alert('Please select all options');
      return;
    }

    if (resourceType === 'pyqs' && !examType) {
      alert('Please select exam type for PYQs');
      return;
    }

    // Fetch from Firebase
    try {
      const results = await fetchResources(department, branch, semester, resourceType, examType);
      displayResources(results);
    } catch (error) {
      console.error('Error fetching resources:', error);
      alert('Failed to fetch resources');
    }
  });
}

async function fetchResources(department, branch, semester, resourceType, examType) {
  // Import from firebase.js
  const { db } = await import('./firebase.js');
  const { collection, query, where, getDocs } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');

  let q;
  if (resourceType === 'notes') {
    q = query(
      collection(db, "notesAndPYQs"),
      where("department", "==", department),
      where("branch", "==", branch),
      where("semester", "==", semester),
      where("resourceType", "==", "notes")
    );
  } else {
    q = query(
      collection(db, "notesAndPYQs"),
      where("department", "==", department),
      where("branch", "==", branch),
      where("semester", "==", semester),
      where("examinationType", "==", examType)
    );
  }

  const querySnapshot = await getDocs(q);
  const results = [];
  querySnapshot.forEach((doc) => {
    results.push({ id: doc.id, ...doc.data() });
  });
  return results;
}

function displayResources(resources) {
  const grid = document.querySelector('.grid');
  grid.innerHTML = ''; // Clear existing

  if (resources.length === 0) {
    grid.innerHTML = '<p>No resources found.</p>';
    return;
  }

  resources.forEach(resource => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h4>${resource.title}</h4>
      <p>${resource.resourceType} • Uploaded by ${resource.uploadedBy}</p>
      <small>⭐ 4.5 | ⬇ 100</small>
      <a href="${resource.fileUrl}" target="_blank">Download</a>
    `;
    grid.appendChild(card);
  });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
  initAcademicOptions();
  initNoticeOptions();
  initLostFound();
});

function initLostFound() {
  const postBtn = document.getElementById('post-item-btn');
  const searchBtn = document.getElementById('search-btn');
  const searchQuery = document.getElementById('search-query');

  if (!postBtn) return; // Not on lostfound page

  // Post item
  postBtn.addEventListener('click', async function() {
    const caption = document.getElementById('item-caption').value;
    const imageFile = document.getElementById('item-image').files[0];
    const category = document.getElementById('item-category').value;
    const location = document.getElementById('item-location').value;

    if (!caption || !category || !location) {
      alert('Please fill all fields');
      return;
    }

    try {
      await postLostItem(caption, imageFile, category, location);
      alert('Item posted successfully');
      loadItems(); // Reload items
    } catch (error) {
      console.error('Error posting item:', error);
      alert('Failed to post item');
    }
  });

  // Search
  searchBtn.addEventListener('click', async function() {
    const query = searchQuery.value;
    if (!query) {
      alert('Enter a search query');
      return;
    }

    try {
      const suggestions = await getGeminiSuggestions(query);
      displaySuggestions(suggestions);
      const results = await searchItems(query);
      displayItems(results);
    } catch (error) {
      console.error('Error searching:', error);
      alert('Search failed');
    }
  });

  // Load items on load
  loadItems();
}

async function postLostItem(caption, imageFile, category, location) {
  const { db, storage } = await import('./firebase.js');
  const { collection, addDoc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
  const { ref, uploadBytes, getDownloadURL } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js');

  let imageUrl = '';
  if (imageFile) {
    const storageRef = ref(storage, `lostfound/${imageFile.name}_${Date.now()}`);
    await uploadBytes(storageRef, imageFile);
    imageUrl = await getDownloadURL(storageRef);
  }

  const newItem = {
    caption,
    imageUrl,
    category,
    location,
    postedBy: localStorage.getItem('name'),
    timestamp: serverTimestamp(),
  };

  await addDoc(collection(db, "lostfound"), newItem);
}

async function loadItems() {
  const items = await searchItems('');
  displayItems(items);
}

async function searchItems(query) {
  const { db } = await import('./firebase.js');
  const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');

  const querySnapshot = await getDocs(collection(db, "lostfound"));
  const results = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    if (!query || data.caption.toLowerCase().includes(query.toLowerCase())) {
      results.push({ id: doc.id, ...data });
    }
  });
  return results;
}

function displayItems(items) {
  const grid = document.getElementById('items-grid');
  grid.innerHTML = '';

  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      ${item.imageUrl ? `<img src="${item.imageUrl}" alt="Item" style="max-width:100%;">` : ''}
      <h4>${item.caption}</h4>
      <p>Category: ${item.category} | Location: ${item.location}</p>
      <p>Posted by: ${item.postedBy}</p>
      <button>Contact</button>
    `;
    grid.appendChild(card);
  });
}

async function getGeminiSuggestions(query) {
  // Placeholder for Gemini API
  // In real implementation, call Google's Gemini API with API key
  // For now, return mock suggestions
  return [
    "Check near the library",
    "Ask in the hostel common area",
    "Look in lost and found office"
  ];
}

function displaySuggestions(suggestions) {
  const suggestionsDiv = document.getElementById('suggestions');
  suggestionsDiv.innerHTML = '<h4>Suggestions:</h4><ul>' + suggestions.map(s => `<li>${s}</li>`).join('') + '</ul>';
}

function initNoticeOptions() {
  const departmentSelect = document.getElementById('notice-department-select');
  const branchSelect = document.getElementById('notice-branch-select');
  const filterBtn = document.getElementById('filter-notices-btn');

  if (!departmentSelect) return; // Not on notice page

  // Department change
  departmentSelect.addEventListener('change', function() {
    const department = this.value;
    branchSelect.innerHTML = '<option value="">Select Course</option>';
    if (department === 'btech') {
      branchSelect.innerHTML += '<option value="cse">CSE</option><option value="cse-aiml">CSE (AI-ML)</option><option value="ds">Data Science</option><option value="ece">ECE</option><option value="me">ME</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'law') {
      branchSelect.innerHTML += '<option value="llb">LLB</option><option value="llm">LLM</option><option value="ba-llb">BA LLB</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'mba') {
      branchSelect.innerHTML += '<option value="finance">Finance</option><option value="marketing">Marketing</option><option value="hr">HR</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'mse') {
      branchSelect.innerHTML += '<option value="mse-general">MSE General</option>';
      branchSelect.style.display = 'block';
    } else if (department === 'other') {
      branchSelect.innerHTML += '<option value="other-course">Other</option>';
      branchSelect.style.display = 'block';
    }
  });

  // Filter notices
  filterBtn.addEventListener('click', async function() {
    const department = departmentSelect.value;
    const branch = branchSelect.value;

    try {
      const notices = await fetchNotices(department, branch);
      displayNotices(notices);
    } catch (error) {
      console.error('Error fetching notices:', error);
      alert('Failed to fetch notices');
    }
  });

  // Load all notices on load
  fetchNotices('', '').then(displayNotices);
}

async function fetchNotices(department, branch) {
  const { db } = await import('./firebase.js');
  const { collection, query, where, getDocs } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');

  let q = collection(db, "notices");
  if (department) {
    q = query(q, where("department", "==", department));
  }
  if (branch) {
    q = query(q, where("branch", "==", branch));
  }

  const querySnapshot = await getDocs(q);
  const results = [];
  querySnapshot.forEach((doc) => {
    results.push({ id: doc.id, ...doc.data() });
  });
  return results;
}

function displayNotices(notices) {
  const examNotices = document.getElementById('exam-notices');
  const events = document.getElementById('events');

  examNotices.innerHTML = '';
  events.innerHTML = '';

  notices.forEach(notice => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<b>${notice.title}</b><p>${notice.description}</p>`;

    if (notice.type === 'exam') {
      examNotices.appendChild(card);
    } else if (notice.type === 'event') {
      events.appendChild(card);
    }
  });
}
