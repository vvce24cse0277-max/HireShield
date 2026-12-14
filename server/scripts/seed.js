require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Analysis = require('../models/Analysis');
const Report = require('../models/Report');
const Notification = require('../models/Notification');
const SavedJob = require('../models/SavedJob');
const { evaluateOpportunityRisk } = require('../services/riskEngine');
const {
  normalizeText,
  extractDomainFromUrl,
  generateJobFingerprint,
} = require('../utils/helpers');

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing collections for clean development seed...');
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Analysis.deleteMany({}),
    Report.deleteMany({}),
    Notification.deleteMany({}),
    SavedJob.deleteMany({}),
  ]);

  // 1. Seed Admin & Student Accounts
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@hireshield.edu').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@HireShield2026';

  const admin = await User.create({
    name: process.env.ADMIN_NAME || 'HireShield Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    profile: {
      university: 'HireShield Trust & Safety',
      degree: 'Security Lead',
    },
  });

  const student1 = await User.create({
    name: 'Aarav Sharma',
    email: 'student@hireshield.edu',
    password: 'Student@123',
    role: 'student',
    profile: {
      university: 'National Institute of Technology',
      degree: 'B.Tech Computer Science',
      graduationYear: 2027,
      skills: ['React', 'Node.js', 'MongoDB', 'Cybersecurity'],
    },
  });

  const student2 = await User.create({
    name: 'Priya Nair',
    email: 'priya@hireshield.edu',
    password: 'Student@123',
    role: 'student',
    profile: {
      university: 'RV College of Engineering',
      degree: 'B.E. Information Science',
      graduationYear: 2026,
      skills: ['Python', 'Express', 'SQL'],
    },
  });

  // 2. Seed Company Trust Database
  const companies = await Company.insertMany([
    {
      name: 'Infosys Limited',
      normalizedName: 'infosys limited',
      officialWebsite: 'https://www.infosys.com/careers',
      officialDomain: 'infosys.com',
      description: 'Global technology services and consulting enterprise.',
      industry: 'IT Services & Consulting',
      verificationStatus: 'Verified',
      adminNotes: 'Verified official career domain and corporate registry.',
      addedBy: admin._id,
      reviewedBy: admin._id,
      lastReviewedAt: new Date(),
    },
    {
      name: 'Zoho Corporation',
      normalizedName: 'zoho corporation',
      officialWebsite: 'https://careers.zohocorp.com',
      officialDomain: 'zohocorp.com',
      description: 'Cloud software suite and SaaS technology company.',
      industry: 'Enterprise Software',
      verificationStatus: 'Verified',
      adminNotes: 'Verified primary corporate recruitment domain.',
      addedBy: admin._id,
      reviewedBy: admin._id,
      lastReviewedAt: new Date(),
    },
    {
      name: 'Apex Global Talent Hub',
      normalizedName: 'apex global talent hub',
      officialWebsite: 'http://apex-hiring-portal.xyz',
      officialDomain: 'apex-hiring-portal.xyz',
      description: 'Unverified third-party placement agency flagged after multiple student complaints.',
      industry: 'Staffing',
      verificationStatus: 'Flagged',
      adminNotes: 'Flagged due to repeated reports of upfront registration fees.',
      addedBy: admin._id,
      reviewedBy: admin._id,
      lastReviewedAt: new Date(),
    },
    {
      name: 'FinBridge Analytics',
      normalizedName: 'finbridge analytics',
      officialWebsite: 'https://finbridgeanalytics.in',
      officialDomain: 'finbridgeanalytics.in',
      description: 'Mid-size fintech analytics startup.',
      industry: 'FinTech',
      verificationStatus: 'Pending',
      adminNotes: 'Awaiting domain ownership confirmation.',
      addedBy: admin._id,
    },
  ]);

  // Helper to create job + run real riskEngine assessment
  const createSampleJobAndAnalysis = async (payload, owner, moderationOverride = null) => {
    const fingerprint = generateJobFingerprint(payload);
    const job = await Job.create({
      ...payload,
      normalizedTitle: normalizeText(payload.title),
      normalizedCompanyName: normalizeText(payload.companyName),
      normalizedDomain: extractDomainFromUrl(payload.applicationUrl),
      fingerprint,
      submittedBy: owner._id,
      moderationStatus: moderationOverride || 'Approved',
    });

    const assessment = await evaluateOpportunityRisk(job.toObject(), { excludeJobId: job._id });
    job.latestRiskScore = assessment.riskScore;
    job.latestRiskLevel = assessment.riskLevel;
    if (moderationOverride === 'Confirmed Fraudulent') {
      job.confirmedFraud = true;
      job.reviewedReportCount = 1;
    } else if (moderationOverride === 'Flagged') {
      job.reviewedReportCount = 1;
    }
    await job.save();

    const analysis = await Analysis.create({
      userId: owner._id,
      jobId: job._id,
      snapshot: {
        title: job.title,
        companyName: job.companyName,
        jobType: job.jobType,
        location: job.location,
        workMode: job.workMode,
        salary: job.salary,
        recruiterName: job.recruiterName,
        recruiterEmail: job.recruiterEmail,
        applicationUrl: job.applicationUrl,
      },
      ...assessment,
    });

    return { job, analysis };
  };

  // Sample 1: Suspicious internship requesting a registration fee (High Risk)
  const sample1 = await createSampleJobAndAnalysis(
    {
      title: 'Summer Software Engineering Internship - Immediate Joining',
      companyName: 'Apex Global Talent Hub',
      description:
        'Congratulations! You are shortlisted for our Summer Software Internship. Pay Rs. 1500 registration fee today to confirm your slot and receive your kit. Limited slots remaining—pay immediately within 24 hours. Send your Aadhaar and PAN card copy on WhatsApp only to finalize onboarding.',
      jobType: 'internship',
      location: 'Remote',
      workMode: 'remote',
      salary: 'Rs. 1,50,000/month stipend',
      recruiterName: 'Rahul Verma',
      recruiterEmail: 'apex.hr.desk@gmail.com',
      applicationUrl: 'http://bit.ly/apex-intern-pay',
      registrationFee: {
        hasFee: true,
        amount: 1500,
        details: 'Refundable training & onboarding registration fee Rs. 1500',
      },
      additionalDetails: 'Contact HR via Telegram only after fee payment.',
    },
    student1,
    'Confirmed Fraudulent'
  );

  // Sample 2: Opportunity with suspicious email & guaranteed selection (Medium/High Risk)
  const sample2 = await createSampleJobAndAnalysis(
    {
      title: 'Associate Cloud Support Intern',
      companyName: 'Infosys Limited',
      description:
        'Direct joining without interview! 100% job placement guarantee for freshers. Earn Rs. 35,000 per week working from home. Submit your application on our external portal and contact our recruiter email for instant offer letter.',
      jobType: 'internship',
      location: 'Bengaluru',
      workMode: 'remote',
      salary: 'Rs. 35,000/week',
      recruiterName: 'Sneha HR',
      recruiterEmail: 'infosys.careers.official@yahoo.com',
      applicationUrl: 'https://infosys-careers-portal.xyz/apply',
      registrationFee: { hasFee: false, amount: 0, details: '' },
    },
    student2,
    'Flagged'
  );

  // Sample 3: Comparatively trustworthy opportunity from a verified company (Low Risk)
  const sample3 = await createSampleJobAndAnalysis(
    {
      title: 'Software Developer Intern (Backend & Distributed Systems)',
      companyName: 'Zoho Corporation',
      description:
        'Join our engineering team for a 6-month internship focused on REST APIs, distributed databases, and automated testing. Selection includes an online coding assessment followed by two technical interviews and an HR discussion. No fees are charged at any stage of recruitment.',
      jobType: 'internship',
      location: 'Chennai',
      workMode: 'onsite',
      salary: 'Rs. 25,000/month stipend',
      recruiterName: 'Campus Hiring Team',
      recruiterEmail: 'campus@zohocorp.com',
      applicationUrl: 'https://careers.zohocorp.com/jobs/internships',
      registrationFee: { hasFee: false, amount: 0, details: '' },
    },
    student1,
    'Approved'
  );

  // Sample 4: Duplicate of a previously submitted flagged opportunity (High Risk with duplicate match)
  const sample4 = await createSampleJobAndAnalysis(
    {
      title: 'Associate Cloud Support Intern',
      companyName: 'Infosys Limited',
      description:
        'Direct joining without interview! 100% job placement guarantee for freshers. Earn Rs. 35,000 per week working from home. Submit your application on our external portal and contact our recruiter email for instant offer letter.',
      jobType: 'internship',
      location: 'Hyderabad',
      workMode: 'remote',
      salary: 'Rs. 35,000/week',
      recruiterName: 'HR Desk',
      recruiterEmail: 'infosys.careers.official@yahoo.com',
      applicationUrl: 'https://infosys-careers-portal.xyz/apply',
      registrationFee: { hasFee: false, amount: 0, details: '' },
    },
    student1,
    'Flagged'
  );

  // 4. Seed Community Reports (including reviewed warning + pending report)
  await Report.insertMany([
    {
      userId: student1._id,
      jobId: sample1.job._id,
      reason: 'Registration fee scam',
      description:
        'Recruiter demanded Rs. 1500 via UPI before scheduling any technical interview and refused to send an email from a corporate domain.',
      status: 'Confirmed Fraudulent',
      adminRemarks:
        'Verified against complaint evidence and domain mismatch. Listing marked Confirmed Fraudulent.',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
    },
    {
      userId: student2._id,
      jobId: sample2.job._id,
      reason: 'Fake recruiter',
      description:
        'Claims to hire for Infosys Limited using a Yahoo address and a .xyz lookalike URL promising no-interview placement.',
      status: 'Resolved',
      adminRemarks: 'Confirmed brand impersonation pattern. Public warning added.',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
    },
    {
      userId: student1._id,
      jobId: sample4.job._id,
      reason: 'Suspicious application link',
      description: 'Same lookalike URL reposted targeting Hyderabad students.',
      status: 'Pending',
    },
  ]);

  // 5. Seed Saved Job & Notifications
  await SavedJob.create({ userId: student1._id, jobId: sample3.job._id });

  await Notification.insertMany([
    {
      userId: student1._id,
      title: 'Welcome to HireShield',
      message:
        'Analyze job and internship postings before paying fees or sharing identity documents.',
      type: 'info',
      relatedLink: '/analyze',
    },
    {
      userId: student1._id,
      title: 'Report Confirmed Fraudulent',
      message:
        'Your report on "Summer Software Engineering Internship - Immediate Joining" was reviewed and confirmed by administrators.',
      type: 'warning',
      relatedLink: '/my-reports',
    },
    {
      userId: admin._id,
      title: '1 Pending Community Report',
      message:
        'A new report for "Associate Cloud Support Intern" awaits administrative review.',
      type: 'report',
      relatedLink: '/admin/reports',
    },
  ]);

  console.log('Seed completed successfully:');
  console.log(`- Admin: ${adminEmail} / ${adminPassword}`);
  console.log('- Student 1: student@hireshield.edu / Student@123');
  console.log('- Student 2: priya@hireshield.edu / Student@123');
  console.log(`- Companies seeded: ${companies.length}`);
  console.log('- Sample analyses scores:');
  console.log(`  1. Fee Scam: ${sample1.analysis.riskScore} (${sample1.analysis.riskLevel})`);
  console.log(`  2. Impersonation + Guarantee: ${sample2.analysis.riskScore} (${sample2.analysis.riskLevel})`);
  console.log(`  3. Verified Zoho Internship: ${sample3.analysis.riskScore} (${sample3.analysis.riskLevel})`);
  console.log(`  4. Duplicate Listing: ${sample4.analysis.riskScore} (${sample4.analysis.riskLevel}), duplicate=${sample4.analysis.duplicateMatch.isDuplicate}`);

  await mongoose.disconnect();
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
