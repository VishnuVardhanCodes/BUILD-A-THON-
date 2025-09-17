(function () {
  const YEAR_EL = document.getElementById('year');
  if (YEAR_EL) YEAR_EL.textContent = String(new Date().getFullYear());

  const API_BASE = 'http://localhost:4000';
  const AUTH_KEY = 'sp_auth';
  const getAuth = () => {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
  };
  const setAuth = (data) => localStorage.setItem(AUTH_KEY, JSON.stringify(data));
  const clearAuth = () => localStorage.removeItem(AUTH_KEY);
  const auth = getAuth();

  async function api(path, opts = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (auth?.token) headers['Authorization'] = `Bearer ${auth.token}`;
    const res = await fetch(`${API_BASE}${path}`, Object.assign({}, opts, { headers }));
    if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
    return res.json();
  }

  // Toggle login/logout
  const navAuthToggle = document.querySelector('[data-auth-toggle]');
  if (navAuthToggle) {
    if (auth?.token) {
      navAuthToggle.textContent = 'Logout';
      navAuthToggle.addEventListener('click', function (e) {
        e.preventDefault();
        clearAuth();
        window.location.href = 'index.html';
      });
    } else {
      navAuthToggle.textContent = 'Login';
    }
  }

  // Login page behavior (attempt login, fallback to signup)
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = /** @type {HTMLInputElement} */(document.getElementById('email')).value.trim();
      const password = /** @type {HTMLInputElement} */(document.getElementById('password')).value.trim();
      const errorEl = document.getElementById('loginError');
      const valid = /.+@.+\..+/.test(email) && password.length >= 4;
      if (!valid) { errorEl && errorEl.classList.remove('hidden'); return; }
      errorEl && errorEl.classList.add('hidden');
      try {
        let data;
        try {
          data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
        } catch (err) {
          // Try auto-signup, then login
          await api('/auth/signup', { method: 'POST', body: JSON.stringify({ name: email.split('@')[0], email, password }) });
          data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
        }
        setAuth({ token: data.token, user: data.user });
        window.location.href = 'dashboard.html';
      } catch (err) {
        errorEl && (errorEl.textContent = (err && err.message) || 'Login failed');
        errorEl && errorEl.classList.remove('hidden');
      }
    });
  }

  // Dashboard guard and data
  if (location.pathname.endsWith('dashboard.html')) {
    if (!auth?.token) { window.location.href = 'login.html'; return; }
    const greeting = document.getElementById('greeting');
    if (greeting && auth?.user?.name) greeting.textContent = `Welcome, ${auth.user.name}`;
    const enrollCount = document.getElementById('enrollCount');
    const dueCount = document.getElementById('dueCount');
    const progressPct = document.getElementById('progressPct');
    // Fetch enrolled courses and assignments
    Promise.all([
      api('/courses/mine'),
      api('/assignments')
    ]).then(([courses, assignments]) => {
      if (enrollCount) enrollCount.textContent = String(courses.length);
      const pending = assignments.filter(a => !a.submissions?.some(s => s.userId === auth.user.id));
      if (dueCount) dueCount.textContent = String(pending.length);
      if (progressPct) progressPct.textContent = `${Math.max(10, Math.min(95, 100 - pending.length * 5))}%`;
      const recentAssignments = document.getElementById('recentAssignments');
      if (recentAssignments) {
        const tbody = recentAssignments.querySelector('tbody');
        const rows = assignments.slice(0, 5).map(a => `<tr><td>${a.courseId}</td><td>${a.name}</td><td>${a.due}</td><td>${a.submissions?.some(s => s.userId === auth.user.id) ? 'Submitted' : 'Pending'}</td></tr>`).join('');
        tbody.innerHTML = rows;
      }
    }).catch(() => {});
  }

  // Logout button on dashboard
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      clearAuth();
      window.location.href = 'index.html';
    });
  }

  // Courses listing
  const courseGrid = document.getElementById('courseGrid');
  if (courseGrid) {
    api('/courses', { method: 'GET' }).then((courses) => {
      courseGrid.innerHTML = courses.map(c => `
        <div class=\"card\">
          <h3>${c.id} • ${c.title}</h3>
          <p>${c.desc}</p>
          ${auth?.token ? `<button class=\"button\" data-enroll=\"${c.id}\">Enroll</button>` : `<a class=\"button\" href=\"login.html\">Login to Enroll</a>`}
        </div>
      `).join('');
      if (auth?.token) {
        courseGrid.querySelectorAll('[data-enroll]').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-enroll');
            try {
              await api(`/courses/enroll/${id}`, { method: 'POST' });
              e.target.textContent = 'Enrolled';
            } catch {}
          });
        });
      }
    }).catch(() => {
      courseGrid.innerHTML = '<div class="muted">Server unavailable. Try starting the backend.</div>';
    });
  }

  // Assignments listing
  const assignmentsTable = document.getElementById('assignmentsTable');
  if (assignmentsTable) {
    const tbody = assignmentsTable.querySelector('tbody');
    if (!auth?.token) {
      tbody.innerHTML = `<tr><td colspan=\"5\"><a class=\"button\" href=\"login.html\">Login to view assignments</a></td></tr>`;
    } else {
      api('/assignments').then((assignments) => {
        tbody.innerHTML = assignments.map(a => `
          <tr>
            <td>${a.courseId}</td>
            <td>${a.name}</td>
            <td>${a.due}</td>
            <td>${a.submissions?.some(s => s.userId === auth.user.id) ? 'Submitted' : 'Pending'}</td>
            <td>${a.submissions?.some(s => s.userId === auth.user.id) ? '<span class=\"muted\">—</span>' : `<button class=\"button\" data-submit=\"${a.id}\">Submit</button>`}</td>
          </tr>
        `).join('');
        tbody.querySelectorAll('[data-submit]').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-submit');
            try {
              await api(`/assignments/submit/${id}`, { method: 'POST', body: JSON.stringify({ url: 'https://example.com/work', notes: 'Submitted via portal' }) });
              e.target.closest('tr').querySelectorAll('td')[3].textContent = 'Submitted';
              e.target.replaceWith(document.createElement('span')).textContent = '';
            } catch {}
          });
        });
      }).catch(() => {
        tbody.innerHTML = '<tr><td colspan="5" class="muted">Server unavailable.</td></tr>';
      });
    }
  }
})();


