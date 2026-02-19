/**
 * Creator Collab Hub - Dashboard Logic
 */

/**
 * Animate counter from 0 to target
 * @param {HTMLElement} element
 * @param {number} target
 * @param {number} duration
 */
function animateCounter(element, target, duration = 1500) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (target - start) * easeOut);
        element.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target;
        }
    }

    requestAnimationFrame(update);
}

/**
 * Initialize Creator Dashboard
 */
async function initCreatorDashboard() {
    // Calculate and animate stats from actual data
    const user = getCurrentUser();
    const applications = getApplicationsByCreator(user.id);
    const total = applications.length;
    const accepted = applications.filter(a => a.status === 'accepted').length;
    const pending = applications.filter(a => a.status === 'pending').length;

    const statsContainer = document.getElementById('creator-stats');
    if (statsContainer) {
        const stats = statsContainer.querySelectorAll('.stat-value');
        if (stats[0]) stats[0].dataset.target = total;
        if (stats[1]) stats[1].dataset.target = accepted;
        if (stats[2]) stats[2].dataset.target = pending;
    }

    await simulateApiDelay(500);
    document.querySelectorAll('#creator-stats .stat-value').forEach(el => {
        const target = parseInt(el.dataset.target) || 0;
        animateCounter(el, target);
    });

    // Load profile from storage
    const user = getCurrentUser();
    const profile = JSON.parse(localStorage.getItem('creator_collab_profile') || '{}');
    if (user && Object.keys(profile).length > 0) {
        document.getElementById('profile-niche').textContent = profile.niche || 'Lifestyle & Fashion';
        document.getElementById('profile-platform').textContent = profile.platform || 'Instagram, YouTube';
        document.getElementById('profile-followers').textContent = profile.followers || '45K';
        document.getElementById('profile-bio').textContent = profile.bio || 'Content creator passionate about sustainable fashion and lifestyle.';
    }

    // Load campaigns
    loadCreatorCampaigns();

    // Load applications
    loadCreatorApplications();

    // Sidebar navigation
    initSidebarNav();
}

/**
 * Load and render campaigns for creator
 */
async function loadCreatorCampaigns() {
    const skeleton = document.getElementById('campaigns-skeleton');
    const grid = document.getElementById('campaigns-grid');
    const filter = document.getElementById('campaign-filter');
    const search = document.getElementById('campaign-search');

    await simulateApiDelay(1000);

    const campaigns = getCampaigns();
    const user = getCurrentUser();
    const appliedIds = getApplicationsByCreator(user.id).map(a => a.campaignId);

    function renderCampaigns(filterCategory = 'all', searchTerm = '') {
        let filtered = campaigns.filter(c => {
            const matchCategory = filterCategory === 'all' || c.category === filterCategory;
            const matchSearch = !searchTerm || 
                c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchCategory && matchSearch;
        });

        grid.innerHTML = filtered.map(campaign => `
            <div class="campaign-card" data-id="${campaign.id}">
                <span class="campaign-category">${campaign.category}</span>
                <h3>${campaign.title}</h3>
                <div class="campaign-budget">${campaign.budget}</div>
                <p class="campaign-description">${campaign.description}</p>
                <div class="campaign-meta">
                    <span>${campaign.brandName}</span>
                    <span>Deadline: ${formatDate(campaign.deadline)}</span>
                </div>
                <div class="campaign-actions">
                    <button class="btn btn-primary btn-apply" data-id="${campaign.id}" 
                            ${appliedIds.includes(campaign.id) ? 'disabled' : ''}>
                        ${appliedIds.includes(campaign.id) ? 'Applied' : 'Apply Now'}
                    </button>
                </div>
            </div>
        `).join('');

        grid.classList.remove('hidden');
        skeleton.classList.add('hidden');

        grid.querySelectorAll('.btn-apply').forEach(btn => {
            if (!btn.disabled) {
                btn.addEventListener('click', (e) => openApplyModal(e.target.dataset.id));
            }
        });
    }

    renderCampaigns();

    filter?.addEventListener('change', () => renderCampaigns(filter.value, search?.value || ''));
    search?.addEventListener('input', () => renderCampaigns(filter?.value || 'all', search.value));
}

/**
 * Load creator applications
 */
async function loadCreatorApplications() {
    const skeleton = document.getElementById('applications-skeleton');
    const table = document.getElementById('applications-table');
    const user = getCurrentUser();

    await simulateApiDelay(800);

    const applications = getApplicationsByCreator(user.id);
    const campaigns = getCampaigns();

    const rows = applications.map(app => {
        const campaign = campaigns.find(c => c.id === app.campaignId);
        return `
            <div class="application-row">
                <div class="application-info">
                    <h4>${campaign?.title || 'Unknown Campaign'}</h4>
                    <span>${campaign?.brandName || ''} • Applied ${formatDate(app.appliedAt)}</span>
                </div>
                <span class="status-badge ${app.status}">${app.status}</span>
            </div>
        `;
    }).join('');

    table.innerHTML = rows || '<p class="empty-state">No applications yet. Apply to campaigns to get started!</p>';
    table.classList.remove('hidden');
    skeleton.classList.add('hidden');
}

/**
 * Initialize profile edit
 */
function initProfileEdit() {
    const editBtn = document.getElementById('edit-profile-btn');
    const display = document.getElementById('profile-display');
    const form = document.getElementById('profile-edit-form');
    const cancelBtn = document.getElementById('cancel-edit-btn');

    const profile = JSON.parse(localStorage.getItem('creator_collab_profile') || '{}');

    editBtn?.addEventListener('click', () => {
        display.classList.add('hidden');
        form.classList.remove('hidden');
        document.getElementById('edit-niche').value = document.getElementById('profile-niche').textContent;
        document.getElementById('edit-platform').value = document.getElementById('profile-platform').textContent;
        document.getElementById('edit-followers').value = document.getElementById('profile-followers').textContent;
        document.getElementById('edit-bio').value = document.getElementById('profile-bio').textContent;
    });

    cancelBtn?.addEventListener('click', () => {
        display.classList.remove('hidden');
        form.classList.add('hidden');
    });

    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const profileData = {
            niche: document.getElementById('edit-niche').value,
            platform: document.getElementById('edit-platform').value,
            followers: document.getElementById('edit-followers').value,
            bio: document.getElementById('edit-bio').value,
        };
        localStorage.setItem('creator_collab_profile', JSON.stringify(profileData));
        document.getElementById('profile-niche').textContent = profileData.niche;
        document.getElementById('profile-platform').textContent = profileData.platform;
        document.getElementById('profile-followers').textContent = profileData.followers;
        document.getElementById('profile-bio').textContent = profileData.bio;
        display.classList.remove('hidden');
        form.classList.add('hidden');
        showToast('Profile updated successfully!', 'success');
    });
}

/**
 * Open apply modal
 * @param {string} campaignId
 */
function openApplyModal(campaignId) {
    const campaign = getCampaignById(campaignId);
    if (!campaign) return;

    const modal = document.getElementById('apply-modal');
    const preview = document.getElementById('apply-campaign-preview');
    const form = document.getElementById('apply-form');

    preview.innerHTML = `
        <h3>${campaign.title}</h3>
        <p>${campaign.budget} • ${campaign.brandName}</p>
    `;
    form.dataset.campaignId = campaignId;
    form.reset();
    modal.classList.remove('hidden');
}

/**
 * Initialize apply modal
 */
function initApplyModal() {
    const modal = document.getElementById('apply-modal');
    const closeBtn = modal?.querySelector('.modal-close');
    const form = document.getElementById('apply-form');

    const closeModal = () => modal?.classList.add('hidden');

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const campaignId = form.dataset.campaignId;
        const user = getCurrentUser();

        await simulateApiDelay(800);

        submitApplication({
            campaignId,
            creatorId: user.id,
            creatorName: user.name,
            message: document.getElementById('apply-message').value,
            portfolio: document.getElementById('apply-portfolio').value || '',
        });

        showToast('Application submitted successfully!', 'success');
        closeModal();
        loadCreatorCampaigns();
        loadCreatorApplications();
    });
}

/**
 * Initialize Brand Dashboard
 */
async function initBrandDashboard() {
    await simulateApiDelay(500);
    document.querySelectorAll('.analytics-value').forEach(el => {
        const target = parseInt(el.dataset.target) || 0;
        animateCounter(el, target);
    });

    loadBrandCampaigns();
    initSidebarNav();
}

/**
 * Load brand campaigns
 */
async function loadBrandCampaigns() {
    const skeleton = document.getElementById('brand-campaigns-skeleton');
    const grid = document.getElementById('brand-campaigns-grid');
    const user = getCurrentUser();

    await simulateApiDelay(1000);

    const campaigns = getCampaignsByBrand(user.id);
    
    if (campaigns.length === 0) {
        grid.innerHTML = '<p class="empty-state">No campaigns yet. Create your first campaign to get started!</p>';
    } else {
        grid.innerHTML = campaigns.map(c => {
            const applicants = getApplicationsByCampaign(c.id);
            return `
                <div class="campaign-card" data-id="${c.id}">
                    <span class="campaign-category">${c.category}</span>
                    <h3>${c.title}</h3>
                    <div class="campaign-budget">${c.budget}</div>
                    <p class="campaign-description">${c.description}</p>
                    <div class="campaign-meta">
                        <span>${applicants.length} applicants</span>
                        <span>Deadline: ${formatDate(c.deadline)}</span>
                    </div>
                    <div class="campaign-actions">
                        <button class="btn btn-primary view-applicants" data-id="${c.id}">
                            View Applicants
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.view-applicants').forEach(btn => {
            btn.addEventListener('click', () => openApplicantsModal(btn.dataset.id));
        });
    }

    grid.classList.remove('hidden');
    skeleton?.classList.add('hidden');
}

/**
 * Initialize create campaign form
 */
function initCreateCampaign() {
    const form = document.getElementById('create-campaign-form');
    const user = getCurrentUser();

    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const campaignData = {
            title: document.getElementById('campaign-title').value,
            category: document.getElementById('campaign-category').value,
            description: document.getElementById('campaign-description').value,
            budget: document.getElementById('campaign-budget').value,
            deadline: document.getElementById('campaign-deadline').value,
            slots: parseInt(document.getElementById('campaign-slots').value) || 5,
        };

        await simulateApiDelay(1000);

        createCampaign(campaignData, user.id, user.name);
        showToast('Campaign created successfully!', 'success');
        form.reset();
        loadBrandCampaigns();

        document.querySelector('.sidebar-link[data-section="campaigns"]').click();
    });
}

/**
 * Open applicants modal
 * @param {string} campaignId
 */
function openApplicantsModal(campaignId) {
    const campaign = getCampaignById(campaignId);
    const modal = document.getElementById('applicants-modal');
    const titleEl = document.getElementById('applicants-campaign-title');
    const listEl = document.getElementById('applicants-list');

    if (!campaign) return;

    titleEl.textContent = `Applicants for "${campaign.title}"`;
    
    const applicants = getApplicationsByCampaign(campaignId);
    
    listEl.innerHTML = applicants.length === 0 
        ? '<p class="empty-state">No applicants yet.</p>'
        : applicants.map(app => `
            <div class="applicant-card" data-app-id="${app.id}">
                <div class="applicant-info">
                    <h4>${app.creatorName}</h4>
                    <p>${app.message?.substring(0, 100) || 'No message'}...</p>
                </div>
                <div class="applicant-actions">
                    ${app.status === 'pending' ? `
                        <button class="btn btn-accept btn-accept-app" data-id="${app.id}">Accept</button>
                        <button class="btn btn-reject btn-reject-app" data-id="${app.id}">Reject</button>
                    ` : `
                        <span class="status-badge ${app.status}">${app.status}</span>
                    `}
                </div>
            </div>
        `).join('');

    listEl.querySelectorAll('.btn-accept-app').forEach(btn => {
        btn.addEventListener('click', () => handleApplicantAction(btn.dataset.id, 'accepted'));
    });
    listEl.querySelectorAll('.btn-reject-app').forEach(btn => {
        btn.addEventListener('click', () => handleApplicantAction(btn.dataset.id, 'rejected'));
    });

    modal.classList.remove('hidden');
}

/**
 * Handle accept/reject applicant
 * @param {string} appId
 * @param {string} status
 */
async function handleApplicantAction(appId, status) {
    await simulateApiDelay(500);
    updateApplicationStatus(appId, status);
    showToast(`Application ${status}!`, 'success');
    
    const card = document.querySelector(`.applicant-card[data-app-id="${appId}"]`);
    if (card) {
        const actions = card.querySelector('.applicant-actions');
        actions.innerHTML = `<span class="status-badge ${status}">${status}</span>`;
    }
}

/**
 * Initialize applicants modal
 */
function initApplicantsModal() {
    const modal = document.getElementById('applicants-modal');
    const closeBtn = modal?.querySelector('.modal-close');

    closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
}

/**
 * Initialize sidebar navigation
 */
function initSidebarNav() {
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
            document.getElementById(`section-${section}`)?.classList.add('active');
        });
    });
}

/**
 * Initialize logout
 */
function initLogout() {
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        logout();
        window.location.href = 'index.html';
    });
}
