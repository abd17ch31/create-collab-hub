/**
 * Creator Collab Hub - Campaigns Data & Logic
 */

const CAMPAIGNS_STORAGE = 'creator_collab_campaigns';
const APPLICATIONS_STORAGE = 'creator_collab_applications';

// Seed data for demo
const SEED_CAMPAIGNS = [
    {
        id: 'c1',
        title: 'Summer Fashion Launch 2025',
        category: 'fashion',
        description: 'Looking for lifestyle and fashion creators to showcase our new summer collection. Must have 10K+ followers and engaged audience.',
        budget: '$500 - $1,500',
        deadline: '2025-03-15',
        slots: 5,
        brandId: 'brand1',
        brandName: 'StyleCo',
        createdAt: '2025-02-01',
    },
    {
        id: 'c2',
        title: 'Tech Gadget Review Campaign',
        category: 'tech',
        description: 'We need tech reviewers to create unboxing and review videos for our latest wireless earbuds. YouTube preferred.',
        budget: '$800 - $2,000',
        deadline: '2025-03-20',
        slots: 3,
        brandId: 'brand2',
        brandName: 'TechFlow',
        createdAt: '2025-02-05',
    },
    {
        id: 'c3',
        title: 'Sustainable Lifestyle Collab',
        category: 'lifestyle',
        description: 'Eco-conscious creators wanted for our sustainable product line. Focus on zero-waste and green living content.',
        budget: '$400 - $1,000',
        deadline: '2025-03-25',
        slots: 8,
        brandId: 'brand3',
        brandName: 'GreenLife',
        createdAt: '2025-02-10',
    },
    {
        id: 'c4',
        title: 'Beauty Essentials Launch',
        category: 'beauty',
        description: 'Beauty creators for skincare and makeup tutorials. Instagram Reels and TikTok preferred.',
        budget: '$600 - $1,200',
        deadline: '2025-03-18',
        slots: 6,
        brandId: 'brand4',
        brandName: 'GlowUp',
        createdAt: '2025-02-12',
    },
    {
        id: 'c5',
        title: 'Fitness App Partnership',
        category: 'fitness',
        description: 'Fitness influencers to promote our new workout app. Need before/after content and workout routines.',
        budget: '$1,000 - $2,500',
        deadline: '2025-04-01',
        slots: 4,
        brandId: 'brand5',
        brandName: 'FitPro',
        createdAt: '2025-02-15',
    },
];

/**
 * Get all campaigns (with seed data if empty)
 * @returns {Array}
 */
function getCampaigns() {
    let campaigns = JSON.parse(localStorage.getItem(CAMPAIGNS_STORAGE) || '[]');
    if (campaigns.length === 0) {
        campaigns = SEED_CAMPAIGNS;
        localStorage.setItem(CAMPAIGNS_STORAGE, JSON.stringify(campaigns));
    }
    return campaigns;
}

/**
 * Save campaigns to storage
 * @param {Array} campaigns
 */
function saveCampaigns(campaigns) {
    localStorage.setItem(CAMPAIGNS_STORAGE, JSON.stringify(campaigns));
}

/**
 * Get campaigns by brand ID
 * @param {string} brandId
 * @returns {Array}
 */
function getCampaignsByBrand(brandId) {
    return getCampaigns().filter(c => c.brandId === brandId);
}

/**
 * Get campaign by ID
 * @param {string} id
 * @returns {Object|null}
 */
function getCampaignById(id) {
    return getCampaigns().find(c => c.id === id) || null;
}

/**
 * Create new campaign
 * @param {Object} campaignData
 * @param {string} brandId
 * @param {string} brandName
 * @returns {Object}
 */
function createCampaign(campaignData, brandId, brandName) {
    const campaigns = getCampaigns();
    const newCampaign = {
        id: generateId(),
        ...campaignData,
        brandId,
        brandName,
        createdAt: new Date().toISOString().split('T')[0],
    };
    campaigns.push(newCampaign);
    saveCampaigns(campaigns);
    return newCampaign;
}

/**
 * Get all applications
 * @returns {Array}
 */
function getApplications() {
    return JSON.parse(localStorage.getItem(APPLICATIONS_STORAGE) || '[]');
}

/**
 * Save applications
 * @param {Array} applications
 */
function saveApplications(applications) {
    localStorage.setItem(APPLICATIONS_STORAGE, JSON.stringify(applications));
}

/**
 * Get applications by creator ID
 * @param {string} creatorId
 * @returns {Array}
 */
function getApplicationsByCreator(creatorId) {
    return getApplications().filter(a => a.creatorId === creatorId);
}

/**
 * Get applications by campaign ID
 * @param {string} campaignId
 * @returns {Array}
 */
function getApplicationsByCampaign(campaignId) {
    return getApplications().filter(a => a.campaignId === campaignId);
}

/**
 * Submit application
 * @param {Object} applicationData
 * @returns {Object}
 */
function submitApplication(applicationData) {
    const applications = getApplications();
    const newApp = {
        id: generateId(),
        ...applicationData,
        status: 'pending',
        appliedAt: new Date().toISOString(),
    };
    applications.push(newApp);
    saveApplications(applications);
    return newApp;
}

/**
 * Update application status
 * @param {string} applicationId
 * @param {string} status - 'accepted' | 'rejected'
 */
function updateApplicationStatus(applicationId, status) {
    const applications = getApplications();
    const index = applications.findIndex(a => a.id === applicationId);
    if (index !== -1) {
        applications[index].status = status;
        applications[index].updatedAt = new Date().toISOString();
        saveApplications(applications);
    }
}

/**
 * Check if creator has already applied to campaign
 * @param {string} creatorId
 * @param {string} campaignId
 * @returns {boolean}
 */
function hasApplied(creatorId, campaignId) {
    return getApplications().some(
        a => a.creatorId === creatorId && a.campaignId === campaignId
    );
}
