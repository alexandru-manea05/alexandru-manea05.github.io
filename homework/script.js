// Dark mode toggle
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️ Light mode';
  }
  
  themeToggle.addEventListener('click', () => {
    if (document.body.hasAttribute('data-theme')) {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      themeToggle.textContent = '🌙 Dark mode';
    } else {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      themeToggle.textContent = '☀️ Light mode';
    }
  });
}

// Stats counter animation (homepage)
const statNumbers = document.querySelectorAll('.stat-number');
if (statNumbers.length) {
  const animateNumbers = () => {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'));
      let current = 0;
      const increment = target / 50;
      const updateCounter = () => {
        if (current < target) {
          current += increment;
          stat.textContent = Math.ceil(current);
          requestAnimationFrame(updateCounter);
        } else {
          stat.textContent = target;
        }
      };
      updateCounter();
    });
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateNumbers();
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });
  
  observer.observe(document.querySelector('.stats'));
}

// ========== PORTFOLIO PAGE: FORM VALIDATION & TABLE MANAGEMENT ==========
const form = document.getElementById('project-form');
const tableBody = document.getElementById('table-body');
let projects = [];

// Load projects from localStorage
function loadProjects() {
  const saved = localStorage.getItem('projects');
  if (saved) {
    projects = JSON.parse(saved);
    renderTable();
  }
}

// Save projects to localStorage
function saveProjects() {
  localStorage.setItem('projects', JSON.stringify(projects));
}

// Render table
function renderTable() {
  if (!tableBody) return;
  tableBody.innerHTML = '';
  if (projects.length === 0) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = `<td colspan="6" style="text-align: center;">✨ No projects yet. Add your first project above! ✨</td>`;
    tableBody.appendChild(emptyRow);
  } else {
    projects.forEach((project, index) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <th scope="row">${escapeHtml(project.name)}</th>
        <td>${escapeHtml(project.description)}</td>
        <td>${escapeHtml(project.tech)}</td>
        <td>${escapeHtml(project.date)}</td>
        <td><img src="${escapeHtml(project.imageUrl)}" alt="${escapeHtml(project.name)} thumbnail" class="table-thumbnail" loading="lazy" onerror="this.src='https://placehold.co/80x60/cccccc/white?text=Error'"></td>
        <td><button class="delete-btn" data-index="${index}" aria-label="Delete ${escapeHtml(project.name)}">🗑️ Delete</button></td>
      `;
      tableBody.appendChild(row);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(btn.getAttribute('data-index'));
        projects.splice(index, 1);
        saveProjects();
        renderTable();
      });
    });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Image preview
const imageUrlInput = document.getElementById('image-url');
const imagePreview = document.getElementById('image-preview');
if (imageUrlInput && imagePreview) {
  imageUrlInput.addEventListener('input', () => {
    const url = imageUrlInput.value;
    if (url && (url.startsWith('http') || url.startsWith('https'))) {
      imagePreview.innerHTML = `<img src="${url}" alt="Preview" style="max-width: 100px; border-radius: 8px;" loading="lazy" onerror="this.src='https://placehold.co/100x80/red/white?text=Invalid+URL'">`;
    } else {
      imagePreview.innerHTML = '';
    }
  });
}

// Validation function
function validateForm() {
  let isValid = true;
  
  const name = document.getElementById('project-name');
  const description = document.getElementById('description');
  const url = document.getElementById('project-url');
  const tech = document.getElementById('technologies');
  const date = document.getElementById('completion-date');
  const image = document.getElementById('image-url');
  
  const nameError = document.getElementById('name-error');
  const descError = document.getElementById('desc-error');
  const urlError = document.getElementById('url-error');
  const techError = document.getElementById('tech-error');
  const dateError = document.getElementById('date-error');
  const imageError = document.getElementById('image-error');
  
  const errors = [nameError, descError, urlError, techError, dateError, imageError];
  errors.forEach(err => { if (err) err.textContent = ''; });
  [name, description, url, tech, date, image].forEach(field => {
    if (field) field.classList.remove('error');
  });
  
  if (!name.value.trim()) {
    nameError.textContent = 'Project name is required';
    name.classList.add('error');
    isValid = false;
  } else if (name.value.trim().length < 2) {
    nameError.textContent = 'Name must be at least 2 characters';
    name.classList.add('error');
    isValid = false;
  }
  
  if (!description.value.trim()) {
    descError.textContent = 'Description is required';
    description.classList.add('error');
    isValid = false;
  } else if (description.value.trim().length < 10) {
    descError.textContent = 'Please provide at least 10 characters';
    description.classList.add('error');
    isValid = false;
  }
  
  const urlPattern = /^https?:\/\/.+/i;
  if (!url.value.trim()) {
    urlError.textContent = 'Project URL is required';
    url.classList.add('error');
    isValid = false;
  } else if (!urlPattern.test(url.value)) {
    urlError.textContent = 'Enter a valid URL starting with http:// or https://';
    url.classList.add('error');
    isValid = false;
  }
  
  if (!tech.value) {
    techError.textContent = 'Please select a technology';
    tech.classList.add('error');
    isValid = false;
  }
  
  if (!date.value) {
    dateError.textContent = 'Completion date is required';
    date.classList.add('error');
    isValid = false;
  } else {
    const selectedDate = new Date(date.value);
    const today = new Date();
    if (selectedDate > today) {
      dateError.textContent = 'Date cannot be in the future';
      date.classList.add('error');
      isValid = false;
    }
  }
  
  if (!image.value.trim()) {
    imageError.textContent = 'Image thumbnail URL is required';
    image.classList.add('error');
    isValid = false;
  } else if (!urlPattern.test(image.value)) {
    imageError.textContent = 'Enter a valid image URL';
    image.classList.add('error');
    isValid = false;
  }
  
  return isValid;
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      const newProject = {
        name: document.getElementById('project-name').value.trim(),
        description: document.getElementById('description').value.trim(),
        projectUrl: document.getElementById('project-url').value.trim(),
        tech: document.getElementById('technologies').value,
        date: document.getElementById('completion-date').value,
        imageUrl: document.getElementById('image-url').value.trim()
      };
      
      projects.unshift(newProject);
      saveProjects();
      renderTable();
      
      const successMsg = document.createElement('div');
      successMsg.setAttribute('role', 'status');
      successMsg.textContent = `Project "${newProject.name}" added successfully!`;
      successMsg.style.position = 'absolute';
      successMsg.style.width = '1px';
      successMsg.style.height = '1px';
      successMsg.style.padding = '0';
      successMsg.style.margin = '-1px';
      successMsg.style.overflow = 'hidden';
      successMsg.style.clip = 'rect(0,0,0,0)';
      successMsg.style.whiteSpace = 'nowrap';
      successMsg.style.border = '0';
      document.body.appendChild(successMsg);
      setTimeout(() => successMsg.remove(), 3000);
      
      form.reset();
      if (imagePreview) imagePreview.innerHTML = '';
    } else {
      const firstError = document.querySelector('.error');
      if (firstError) firstError.focus();
    }
  });
  
  const resetBtn = document.getElementById('reset-form');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      if (imagePreview) imagePreview.innerHTML = '';
      const errorMessages = document.querySelectorAll('.error-message');
      errorMessages.forEach(msg => msg.textContent = '');
      const errorFields = document.querySelectorAll('.error');
      errorFields.forEach(field => field.classList.remove('error'));
    });
  }
}

loadProjects();

// Rotating word animation
const rotatingWords = ['accessible', 'performant', 'inclusive', 'responsive'];
let wordIndex = 0;
const rotatingElement = document.getElementById('rotating-word');
if (rotatingElement) {
  setInterval(() => {
    wordIndex = (wordIndex + 1) % rotatingWords.length;
    rotatingElement.style.opacity = '0';
    setTimeout(() => {
      rotatingElement.textContent = rotatingWords[wordIndex];
      rotatingElement.style.opacity = '1';
    }, 150);
  }, 2000);
}