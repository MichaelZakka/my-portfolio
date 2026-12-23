/**
 * Rich demo data for recording videos of the platform: requests, proposals,
 * client projects (milestones, tasks, reviews, messages, meetings, files),
 * private client reviews, contact messages, analytics and site problems.
 *
 * LOCAL ONLY: refuses to run unless DATABASE_URL points at localhost.
 * It wipes the portal/lead tables of that local database first.
 *
 * Set the local database URLs in .env.local before running:
 *   node scripts/seed-demo.mjs
 *
 * Every demo client signs in at /portal/login with DEMO_PASSWORD (below, or
 * SEED_CLIENT_PASSWORD). The admin row uses ADMIN_EMAIL from the env.
 */
import { createHash, randomBytes } from 'crypto';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* not present */
  }
}

const isLocal = (url) => /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url || '');
if (!isLocal(process.env.DATABASE_URL) || !isLocal(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)) {
  console.error('Refusing to run: DATABASE_URL (and DATABASE_URL_UNPOOLED) must point at localhost.');
  process.exit(1);
}

const prisma = new PrismaClient();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
const DEMO_PASSWORD = process.env.SEED_CLIENT_PASSWORD || 'DemoPortal-2026';

const DAY = 864e5;
const HOUR = 36e5;
const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * HOUR);
const ahead = (d, h = 0) => new Date(Date.now() + d * DAY + h * HOUR);
const dateOnly = (offset) => {
  const d = new Date(Date.now() + offset * DAY);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};
const at = (date, hour, min = 0) => {
  const d = new Date(date);
  d.setUTCHours(hour, min, 0, 0);
  return d;
};
const sha = (s) => createHash('sha256').update(s).digest('hex');
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const J = JSON.stringify;

async function wipe() {
  // Order matters only where cascades don't cover it.
  await prisma.project.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.user.deleteMany();
  await prisma.analyticsEvent.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.errorEvent.deleteMany();
  await prisma.adminState.deleteMany();
}

// ---------------------------------------------------------------------------
// Requests (leads)
// ---------------------------------------------------------------------------
const baseBrief = {
  projectTypeOther: '',
  businessDomainOther: '',
  brandName: '',
  tagline: '',
  references: '',
  logoUrl: '',
  primaryColor: '',
  secondaryColor: '',
  accentColor: '',
  visualNotes: '',
  phone: '',
};

const LEADS = [
  {
    key: 'saffron', status: 'won', days: 46, locale: 'en',
    clientName: 'Lina Haddad', clientEmail: 'lina@saffronhouse.co', company: 'Saffron House', phone: '+961 70 412 338',
    projectTitle: 'Saffron House restaurant website',
    projectDescription: 'Our Beirut restaurant needs a bilingual website with the menu, table reservations through WhatsApp, and a gallery. Most guests find us on Instagram, so it has to be fast on phones.',
    timeline: '6 weeks', budget: '$1.5k–$5k', projectTypes: ['web'], businessDomains: ['Food & Hospitality'],
    hasBrand: 'Yes', brandName: 'Saffron House', tagline: 'Levantine kitchen since 1998', personalities: ['Luxury', 'Friendly'],
    references: 'https://www.ottolenghi.co.uk', primaryColor: '#7A1F1F', secondaryColor: '#F4E9D8', accentColor: '#D4A017',
    mood: 'Dark', colorApproach: 'match', visualNotes: 'Warm photography, gold accents, nothing that feels like a template.',
  },
  {
    key: 'nour', status: 'won', days: 38, locale: 'ar',
    clientName: 'نور الأتاسي', clientEmail: 'nour@nourskincare.com', company: 'نور للعناية بالبشرة', phone: '+963 944 218 607',
    projectTitle: 'متجر نور للعناية بالبشرة',
    projectDescription: 'نحتاج متجراً إلكترونياً باللغتين العربية والإنجليزية لمنتجاتنا الطبيعية، مع الدفع عند الاستلام وصفحات منتجات واضحة تشرح المكونات.',
    timeline: 'شهرين', budget: '$5k+', projectTypes: ['shopify'], businessDomains: ['E-commerce / Retail'],
    hasBrand: 'In progress', brandName: 'نور', tagline: 'جمال من الطبيعة', personalities: ['Minimal', 'Modern'],
    mood: 'Light', colorApproach: 'open', visualNotes: 'ألوان هادئة، خطوط عربية أنيقة، وصور منتجات على خلفيات فاتحة.',
  },
  {
    key: 'atlas', status: 'won', days: 120, locale: 'en',
    clientName: 'Omar Khalil', clientEmail: 'omar.khalil@atlaslogistics.io', company: 'Atlas Logistics', phone: '+971 50 377 1942',
    projectTitle: 'Atlas Logistics marketing site + shipment tracker',
    projectDescription: 'Corporate site in English and Arabic for a Dubai freight company, plus a simple page where customers enter a tracking number and see the shipment status from our API.',
    timeline: '2 months', budget: '$5k+', projectTypes: ['web'], businessDomains: ['SaaS / Tech'],
    hasBrand: 'Yes', brandName: 'Atlas Logistics', tagline: 'Moving the Gulf forward', personalities: ['Corporate', 'Technical'],
    primaryColor: '#0B2545', secondaryColor: '#13315C', accentColor: '#F2A541', mood: 'Either', colorApproach: 'match',
  },
  {
    key: 'bloom', status: 'won', days: 9, locale: 'en',
    clientName: 'Sara Mansour', clientEmail: 'sara@bloomacademy.org', company: 'Bloom Academy', phone: '+962 79 640 2215',
    projectTitle: 'Bloom Academy course landing page',
    projectDescription: 'Landing page for our new online English course for teenagers in Amman: course outline, pricing, teacher bios and a registration form.',
    timeline: '3 weeks', budget: '$500–$1.5k', projectTypes: ['landing'], businessDomains: ['Education'],
    hasBrand: 'No', personalities: ['Playful', 'Friendly'], mood: 'Light', colorApproach: 'open',
  },
  {
    key: 'dar', status: 'proposal', days: 6, locale: 'ar',
    clientName: 'كريم الشامي', clientEmail: 'karim@daralyasmin.sy', company: 'دار الياسمين العقارية', phone: '+963 933 551 470',
    projectTitle: 'موقع دار الياسمين العقارية',
    projectDescription: 'موقع لعرض الشقق والعقارات في دمشق مع فلترة حسب المنطقة والسعر، ونموذج تواصل يرسل الطلب على واتساب.',
    timeline: '5 أسابيع', budget: '$1.5k–$5k', projectTypes: ['web'], businessDomains: ['Real Estate'],
    hasBrand: 'Yes', brandName: 'دار الياسمين', personalities: ['Luxury', 'Modern'], mood: 'Light', colorApproach: 'match',
    primaryColor: '#1F4E3D', secondaryColor: '#F7F3EA', accentColor: '#C9A44C',
  },
  {
    key: 'pulse', status: 'qualified', days: 4, locale: 'en',
    clientName: 'Daniel Weber', clientEmail: 'daniel@pulsefit.de', company: 'PulseFit', phone: '+49 151 2384 9921',
    projectTitle: 'PulseFit gym app MVP',
    projectDescription: 'A mobile app for our three gyms in Berlin: class booking, membership QR code and push reminders. We want an MVP to test with members first.',
    timeline: '3 months', budget: '$5k+', projectTypes: ['mobile'], businessDomains: ['Healthcare'],
    hasBrand: 'Yes', brandName: 'PulseFit', personalities: ['Bold', 'Modern'], mood: 'Dark', colorApproach: 'match',
  },
  {
    key: 'cedar', status: 'contacted', days: 3, locale: 'en',
    clientName: 'Rami Aoun', clientEmail: 'rami@cedarroastery.com', company: 'Cedar Roastery', phone: '+961 3 908 115',
    projectTitle: 'Online shop for specialty coffee',
    projectDescription: 'We roast specialty coffee in Byblos and want to sell beans and subscriptions online with delivery across Lebanon.',
    timeline: '1 month', budget: '$1.5k–$5k', projectTypes: ['shopify'], businessDomains: ['E-commerce / Retail', 'Food & Hospitality'],
    hasBrand: 'Yes', brandName: 'Cedar Roastery', personalities: ['Minimal', 'Friendly'], mood: 'Light', colorApproach: 'match',
  },
  {
    key: 'hope', status: 'new', days: 1, locale: 'ar',
    clientName: 'ريم الحلبي', clientEmail: 'reem@amalfoundation.org', company: 'جمعية أمل', phone: '+963 955 102 384',
    projectTitle: 'موقع جمعية أمل الخيرية',
    projectDescription: 'نريد موقعاً بسيطاً يعرّف بمشاريع الجمعية في حلب، مع صفحة للتبرع وأخبار النشاطات.',
    timeline: 'غير محدد', budget: 'Not sure yet', projectTypes: ['web'], businessDomains: ['Nonprofit / Community'],
    hasBrand: 'No', personalities: ['Friendly'], mood: 'Light', colorApproach: 'open',
  },
  {
    key: 'yasmin', status: 'new', days: 0.2, locale: 'en',
    clientName: 'Yasmin Farah', clientEmail: 'hello@yasminfarah.design', company: '', phone: '',
    projectTitle: 'Portfolio for an interior designer',
    projectDescription: 'I need a clean portfolio site to show my interior design projects with large photos, plus a page about my process.',
    timeline: '2–3 weeks', budget: '$500–$1.5k', projectTypes: ['web'], businessDomains: ['Creative / Portfolio / Personal Brand'],
    hasBrand: 'In progress', personalities: ['Minimal', 'Luxury'], mood: 'Light', colorApproach: 'open',
  },
  {
    key: 'medi', status: 'lost', days: 27, locale: 'en',
    clientName: 'Tarek Nasser', clientEmail: 'tarek@medicareclinic.ae', company: 'MediCare Clinic', phone: '+971 55 210 7734',
    projectTitle: 'Clinic appointment booking',
    projectDescription: 'Booking system for a dental clinic with doctor schedules and SMS reminders.',
    timeline: 'ASAP', budget: '$500–$1.5k', projectTypes: ['web'], businessDomains: ['Healthcare'],
    hasBrand: 'Yes', personalities: ['Corporate'], mood: 'Light', colorApproach: 'match',
    notes: 'Budget too small for a full booking system; suggested an off-the-shelf tool.',
  },
  {
    key: 'lens', status: 'archived', days: 64, locale: 'en',
    clientName: 'Maya Saliba', clientEmail: 'maya@lensandlight.studio', company: 'Lens & Light Studio', phone: '',
    projectTitle: 'Photography studio landing page',
    projectDescription: 'One-page site for wedding photography packages.',
    timeline: '2 weeks', budget: 'Under $500', projectTypes: ['landing'], businessDomains: ['Creative / Portfolio / Personal Brand'],
    hasBrand: 'Yes', personalities: ['Luxury'], mood: 'Dark', colorApproach: 'match',
  },
];

const STATUS_PATH = {
  new: ['new'],
  contacted: ['new', 'contacted'],
  qualified: ['new', 'contacted', 'qualified'],
  proposal: ['new', 'contacted', 'qualified', 'proposal'],
  won: ['new', 'contacted', 'qualified', 'proposal', 'won'],
  lost: ['new', 'contacted', 'lost'],
  archived: ['new', 'contacted', 'archived'],
};

async function createLeads() {
  const leads = {};
  for (const l of LEADS) {
    const { key, status, days, locale, notes = '', projectTypes, businessDomains, personalities, ...brief } = l;
    const created = ago(days);
    const lead = await prisma.lead.create({
      data: {
        ...baseBrief,
        ...brief,
        status,
        notes,
        contactLocale: locale,
        projectTypes: J(projectTypes),
        businessDomains: J(businessDomains),
        personalities: J(personalities),
        landingPath: locale === 'ar' ? '/ar' : '/',
        referrer: pick(['https://www.instagram.com/', 'https://www.google.com/', 'https://www.linkedin.com/', null]),
        userAgent: 'Mozilla/5.0',
        emailSent: true,
        createdAt: created,
        lastContactedAt: status === 'new' ? null : new Date(created.getTime() + 0.5 * DAY),
      },
    });
    const path = STATUS_PATH[status];
    for (let i = 1; i < path.length; i++) {
      await prisma.leadStatusEvent.create({
        data: { leadId: lead.id, fromStatus: path[i - 1], toStatus: path[i], createdAt: new Date(created.getTime() + i * 0.6 * DAY) },
      });
    }
    leads[key] = lead;
  }
  return leads;
}

// ---------------------------------------------------------------------------
// Proposals
// ---------------------------------------------------------------------------
async function proposal(lead, { version = 1, status, locale, title, summary, phases, total, included, excluded, clientProvides, sentDaysAgo, respondedDaysAgo, responseNote }) {
  const sentAt = sentDaysAgo != null ? ago(sentDaysAgo) : null;
  const data = {
    leadId: lead.id, version, status, locale, title, summary,
    phases: J(phases), included: J(included), excluded: J(excluded), clientProvides: J(clientProvides),
    currency: 'USD', totalAmount: total,
    paymentTerms: locale === 'ar' ? '50% عند الموافقة، 50% عند الإطلاق' : '50% upfront, 50% on launch',
    revisionRounds: 2, validDays: 14,
    recipientEmail: sentAt ? lead.clientEmail : null,
    recipientName: sentAt ? lead.clientName : null,
    tokenHash: sentAt ? sha(randomBytes(24).toString('hex')) : null,
    sentAt, validUntil: sentAt ? new Date(sentAt.getTime() + 14 * DAY) : null, emailSent: !!sentAt,
    respondedAt: respondedDaysAgo != null ? ago(respondedDaysAgo) : null,
    responseNote: responseNote ?? null,
    createdAt: sentAt ? new Date(sentAt.getTime() - HOUR * 3) : ago(1),
  };
  if (status === 'accepted') {
    data.signerName = lead.clientName;
    data.signerIp = '10.0.0.1';
    data.signerUserAgent = 'Mozilla/5.0';
    data.snapshot = J({ title, summary, phases, included, excluded, clientProvides, totalAmount: total, currency: 'USD' });
    data.snapshotHash = sha(data.snapshot);
  }
  return prisma.proposal.create({ data });
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
async function createUsers() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const admin = await prisma.user.create({
    data: { email: ADMIN_EMAIL, name: 'Michael Zakka', role: 'admin', emailVerifiedAt: ago(200) },
  });
  const client = (email, name, locale, tz, lastLoginDays) =>
    prisma.user.create({
      data: {
        email, name, role: 'client', passwordHash, locale, timeZone: tz,
        emailVerifiedAt: ago(40), lastLoginAt: lastLoginDays != null ? ago(lastLoginDays) : null,
      },
    });
  return {
    admin,
    lina: await client('lina@saffronhouse.co', 'Lina Haddad', 'en', 'Asia/Beirut', 0.1),
    georges: await client('georges@saffronhouse.co', 'Georges Haddad', 'en', 'Asia/Beirut', 2),
    nour: await client('nour@nourskincare.com', 'نور الأتاسي', 'ar', 'Asia/Damascus', 0.3),
    omar: await client('omar.khalil@atlaslogistics.io', 'Omar Khalil', 'en', 'Asia/Dubai', 5),
    sara: await client('sara@bloomacademy.org', 'Sara Mansour', 'en', 'Asia/Amman', 1),
  };
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
function makeLogger(projectId, adminId) {
  return (type, summary, meta, visibleToClient, createdAt, actorId = adminId) =>
    prisma.activity.create({ data: { projectId, actorId, type, summary, meta: J(meta), visibleToClient, createdAt } });
}

async function buildProject({ lead, name, summary, status, startedDaysAgo, etaDays, members, milestones, admin, completedDaysAgo }) {
  const project = await prisma.project.create({
    data: {
      requestId: lead.id, name, summary, status,
      startedAt: ago(startedDaysAgo), createdAt: ago(startedDaysAgo + 1),
      estimatedCompletion: etaDays != null ? dateOnly(etaDays) : null,
      completedAt: completedDaysAgo != null ? ago(completedDaysAgo) : null,
      adminLastReadAt: ago(0.5),
      members: { create: members.map((u) => ({ userId: u.id, role: 'client', createdAt: ago(startedDaysAgo), lastReadAt: ago(0.4) })) },
    },
  });
  const log = makeLogger(project.id, admin.id);
  await log('PROPOSAL_ACCEPTED', `${members[0].name} accepted the proposal`, { name: members[0].name }, true, ago(startedDaysAgo + 1), members[0].id);
  await log('PROJECT_CREATED', `Project "${name}" created`, { name }, true, ago(startedDaysAgo + 1));
  for (const m of members) {
    await prisma.invitation.create({
      data: {
        projectId: project.id, email: m.email, tokenHash: sha(randomBytes(16).toString('hex')),
        userId: m.id, expiresAt: ago(startedDaysAgo - 7), acceptedAt: ago(startedDaysAgo), lastSentAt: ago(startedDaysAgo + 1), emailSent: true,
        createdAt: ago(startedDaysAgo + 1),
      },
    });
    await log('INVITE_ACCEPTED', `${m.name} accepted the invitation`, { name: m.name }, true, ago(startedDaysAgo), m.id);
  }

  const ms = [];
  let order = 0;
  for (const spec of milestones) {
    const m = await prisma.milestone.create({
      data: {
        projectId: project.id, title: spec.title, description: spec.description, status: spec.status, order: order++,
        estimatedDays: spec.days, dueDate: dateOnly(spec.due),
        completedAt: spec.status === 'done' ? ago(spec.doneAgo ?? 1) : null, createdAt: ago(startedDaysAgo),
      },
    });
    await log('MILESTONE_CREATED', `Milestone added: ${m.title}`, { milestoneId: m.id, title: m.title }, true, ago(startedDaysAgo));
    let tOrder = 0;
    for (const [title, tStatus, visible, description = ''] of spec.tasks ?? []) {
      const t = await prisma.task.create({
        data: {
          projectId: project.id, milestoneId: m.id, title, description, status: tStatus, visibleToClient: visible, order: tOrder++,
          completedAt: tStatus === 'done' ? ago((spec.doneAgo ?? 2) + 1) : null, createdAt: ago(startedDaysAgo - 1),
        },
      });
      if (tStatus === 'done') await log('TASK_COMPLETED', `Task completed: ${title}`, { taskId: t.id, title }, visible, ago((spec.doneAgo ?? 2) + 1));
      m.tasks = [...(m.tasks ?? []), t];
    }
    if (spec.status === 'done') {
      const reviewer = members[0];
      const rv = await prisma.milestoneReview.create({
        data: {
          projectId: project.id, milestoneId: m.id, status: 'approved', note: spec.reviewNote ?? 'Please review this phase.',
          requestedById: admin.id, requestedAt: ago((spec.doneAgo ?? 1) + 1), respondedById: reviewer.id,
          respondedAt: ago(spec.doneAgo ?? 1), response: spec.approval ?? null, emailSent: true,
        },
      });
      await log('MILESTONE_REVIEW_REQUESTED', `Approval requested: ${m.title}`, { milestoneId: m.id, reviewId: rv.id, title: m.title }, true, ago((spec.doneAgo ?? 1) + 1));
      await log('MILESTONE_APPROVED', `${reviewer.name} approved ${m.title}`, { milestoneId: m.id, reviewId: rv.id, title: m.title, name: reviewer.name }, true, ago(spec.doneAgo ?? 1), reviewer.id);
      await log('MILESTONE_COMPLETED', `Milestone completed: ${m.title}`, { milestoneId: m.id, title: m.title }, true, ago(spec.doneAgo ?? 1));
    }
    ms.push(m);
  }
  await prisma.project.update({ where: { id: project.id }, data: { currentPhase: (ms.find((m) => m.status !== 'done') ?? ms.at(-1)).title } });
  return { project, ms, log };
}

async function thread(projectId, lines, log) {
  const created = [];
  for (const [sender, content, daysAgo] of lines) {
    const msg = await prisma.message.create({
      data: { projectId, senderId: sender.id, content, createdAt: ago(daysAgo), emailSent: true },
    });
    await log('MESSAGE_SENT', `${sender.name} sent a message`, { messageId: msg.id, senderName: sender.name }, true, ago(daysAgo), sender.id);
    created.push(msg);
  }
  return created;
}

async function file(projectId, uploader, filename, mimeType, size, daysAgo, log, extra = {}) {
  const f = await prisma.projectFile.create({
    data: {
      projectId, uploadedById: uploader.id, filename, mimeType, fileSize: size,
      storageKey: `demo/${projectId}/${randomBytes(6).toString('hex')}-${filename}`, storageDriver: 'local',
      createdAt: ago(daysAgo), ...extra,
    },
  });
  await log('FILE_UPLOADED', `${uploader.name} uploaded ${filename}`, { fileId: f.id, filename, name: uploader.name }, f.visibleToClient, ago(daysAgo), uploader.id);
  return f;
}

async function main() {
  await wipe();
  const leads = await createLeads();
  const u = await createUsers();
  const { admin } = u;

  // ---- proposals --------------------------------------------------------
  const webPhases = [
    { title: 'Discovery & content', description: 'Goals, sitemap, menu and copy in both languages.', durationDays: 7 },
    { title: 'Design', description: 'Homepage and inner pages, mobile first, English and Arabic.', durationDays: 12 },
    { title: 'Build', description: 'Next.js build, CMS for the menu, reservations via WhatsApp.', durationDays: 14 },
    { title: 'QA & launch', description: 'Testing on phones, SEO basics, launch on Vercel.', durationDays: 5 },
  ];
  await proposal(leads.saffron, {
    status: 'accepted', locale: 'en', title: 'Saffron House website', total: 3200,
    summary: 'A fast bilingual website that turns Instagram visitors into reservations.',
    phases: webPhases, included: ['English & Arabic (RTL)', 'Editable menu', 'WhatsApp reservations', 'Basic SEO', '30 days of support'],
    excluded: ['Photography', 'Online payments'], clientProvides: ['Menu in both languages', 'Photos', 'Logo files'],
    sentDaysAgo: 44, respondedDaysAgo: 42,
  });
  await proposal(leads.nour, {
    status: 'accepted', locale: 'ar', title: 'متجر نور الإلكتروني', total: 5800,
    summary: 'متجر شوبيفاي ثنائي اللغة مع الدفع عند الاستلام وصفحات منتجات تشرح المكونات.',
    phases: [
      { title: 'الاكتشاف والهوية', description: 'تحديد الفئات والمنتجات واستكمال الهوية البصرية.', durationDays: 10 },
      { title: 'التصميم', description: 'تصميم الصفحة الرئيسية وصفحات المنتجات والسلة.', durationDays: 14 },
      { title: 'إعداد المتجر', description: 'إعداد شوبيفاي، الشحن، والدفع عند الاستلام.', durationDays: 14 },
      { title: 'الإطلاق', description: 'إضافة المنتجات والاختبار والإطلاق.', durationDays: 7 },
    ],
    included: ['عربي وإنجليزي', 'حتى 60 منتجاً', 'الدفع عند الاستلام', 'تدريب على إدارة المتجر'],
    excluded: ['تصوير المنتجات', 'اشتراك شوبيفاي'], clientProvides: ['صور المنتجات', 'وصف المكونات', 'أسعار الشحن'],
    sentDaysAgo: 36, respondedDaysAgo: 33,
  });
  await proposal(leads.atlas, {
    status: 'accepted', locale: 'en', title: 'Atlas Logistics website & tracker', total: 7400,
    summary: 'Corporate site plus a shipment tracker connected to your API.',
    phases: [
      { title: 'Discovery', description: 'Sitemap, API review, content plan.', durationDays: 7 },
      { title: 'Design', description: 'Corporate pages and tracker UI.', durationDays: 14 },
      { title: 'Build & integration', description: 'Next.js build and tracking API integration.', durationDays: 21 },
      { title: 'Launch', description: 'QA, performance, go live.', durationDays: 7 },
    ],
    included: ['English & Arabic', 'Shipment tracker', 'Contact & quote forms', 'Analytics'], excluded: ['API changes on your side'],
    clientProvides: ['API documentation', 'Brand guidelines'], sentDaysAgo: 118, respondedDaysAgo: 115,
  });
  await proposal(leads.bloom, {
    status: 'accepted', locale: 'en', title: 'Bloom Academy landing page', total: 1200,
    summary: 'A cheerful landing page that gets parents to register their teens.',
    phases: [
      { title: 'Copy & structure', description: 'Sections, copy and registration fields.', durationDays: 4 },
      { title: 'Design & build', description: 'Design and build in one pass.', durationDays: 8 },
      { title: 'Launch', description: 'Testing and launch.', durationDays: 3 },
    ],
    included: ['Registration form', 'Teacher bios', 'Mobile first'], excluded: ['Payment processing'], clientProvides: ['Course outline', 'Teacher photos'],
    sentDaysAgo: 8, respondedDaysAgo: 7,
  });
  await proposal(leads.dar, {
    version: 1, status: 'superseded', locale: 'ar', title: 'موقع دار الياسمين', total: 4200,
    summary: 'موقع عقاري مع فلترة وبحث.', phases: webPhases.slice(0, 3), included: ['فلترة العقارات'], excluded: [], clientProvides: [],
    sentDaysAgo: 5, respondedDaysAgo: 4, responseNote: 'هل يمكن تقليل التكلفة وتأجيل لوحة الإدارة للمرحلة الثانية؟',
  });
  await proposal(leads.dar, {
    version: 2, status: 'sent', locale: 'ar', title: 'موقع دار الياسمين — النسخة المعدلة', total: 3400,
    summary: 'موقع عقاري مع فلترة حسب المنطقة والسعر، ولوحة الإدارة في مرحلة لاحقة.',
    phases: [
      { title: 'الاكتشاف', description: 'هيكلة الموقع وبيانات العقارات.', durationDays: 5 },
      { title: 'التصميم', description: 'صفحات القوائم والتفاصيل.', durationDays: 10 },
      { title: 'البناء والإطلاق', description: 'البرمجة والاختبار والإطلاق.', durationDays: 14 },
    ],
    included: ['عربي وإنجليزي', 'فلترة العقارات', 'تواصل عبر واتساب'], excluded: ['لوحة الإدارة'], clientProvides: ['صور العقارات', 'الأسعار'],
    sentDaysAgo: 2,
  });
  await proposal(leads.pulse, {
    status: 'draft', locale: 'en', title: 'PulseFit app MVP', total: 9500,
    summary: 'React Native MVP with booking, membership QR and reminders.',
    phases: [
      { title: 'Discovery', description: 'User flows and backend plan.', durationDays: 10 },
      { title: 'Design', description: 'App screens.', durationDays: 14 },
      { title: 'Build', description: 'iOS and Android.', durationDays: 35 },
    ],
    included: ['iOS & Android', 'Class booking', 'QR membership'], excluded: ['App Store fees'], clientProvides: ['Class schedule data'],
  });

  // ---- Project 1: Saffron House (in progress, English, rich) --------------
  {
    const { project, ms, log } = await buildProject({
      lead: leads.saffron, admin, name: 'Saffron House website', status: 'in_progress',
      summary: 'Bilingual restaurant website with an editable menu, gallery and WhatsApp reservations.',
      startedDaysAgo: 41, etaDays: 12, members: [u.lina, u.georges],
      milestones: [
        { title: 'Discovery & content', description: 'Goals, sitemap, menu and copy in both languages.', status: 'done', days: 7, due: -32, doneAgo: 33,
          approval: 'Looks great, the sitemap is exactly what we need.',
          tasks: [['Kick-off call', 'done', true], ['Sitemap', 'done', true], ['Collect menu in English and Arabic', 'done', true], ['Competitor review', 'done', false]] },
        { title: 'Design', description: 'Homepage and inner pages, mobile first, English and Arabic.', status: 'done', days: 12, due: -18, doneAgo: 17,
          approval: 'Love the gold details. Approved!',
          tasks: [['Homepage design', 'done', true], ['Menu page design', 'done', true], ['Arabic layout pass', 'done', true], ['Gallery design', 'done', true]] },
        { title: 'Build', description: 'Next.js build, CMS for the menu, reservations via WhatsApp.', status: 'in_progress', days: 14, due: 4,
          tasks: [['Homepage build', 'done', true], ['Menu with categories and prices', 'in_progress', true], ['WhatsApp reservation button', 'in_progress', true], ['Image optimisation pipeline', 'todo', false], ['Gallery lightbox', 'todo', true]] },
        { title: 'QA & launch', description: 'Testing on phones, SEO basics, launch on Vercel.', status: 'todo', days: 5, due: 12,
          tasks: [['Test on iPhone and Android', 'todo', true], ['Connect saffronhouse.co domain', 'todo', true], ['Google Business profile link', 'todo', true]] },
      ],
    });
    const build = ms[2];
    // A change request round on the build milestone, then an open one.
    const rv = await prisma.milestoneReview.create({
      data: {
        projectId: project.id, milestoneId: build.id, status: 'changes_requested', note: 'The homepage and menu are live on the preview link. Please check them on your phone.',
        link: 'https://saffron-preview.vercel.app', requestedById: admin.id, requestedAt: ago(4), respondedById: u.lina.id, respondedAt: ago(3),
        response: 'The menu prices should show in both USD and LBP, and the Arabic menu titles look a bit small on mobile.', emailSent: true,
      },
    });
    await log('MILESTONE_REVIEW_REQUESTED', `Approval requested: ${build.title}`, { milestoneId: build.id, reviewId: rv.id, title: build.title }, true, ago(4));
    await log('MILESTONE_CHANGES_REQUESTED', `Lina Haddad requested changes to ${build.title}`, { milestoneId: build.id, reviewId: rv.id, title: build.title, name: 'Lina Haddad' }, true, ago(3), u.lina.id);
    await prisma.reviewComment.createMany({
      data: [
        { projectId: project.id, reviewId: rv.id, authorId: admin.id, authorRole: 'admin', body: 'Good catch! I will add the LBP price under the USD one and bump the Arabic titles to 18px.', createdAt: ago(2.8) },
        { projectId: project.id, reviewId: rv.id, authorId: u.lina.id, authorRole: 'client', body: 'Perfect, thank you. Use the rate we update weekly, I will send it every Monday.', createdAt: ago(2.6) },
      ],
    });

    const menuTask = build.tasks[1];
    await prisma.taskComment.createMany({
      data: [
        { projectId: project.id, taskId: menuTask.id, authorId: u.georges.id, authorRole: 'client', body: 'Can we mark vegetarian dishes with a small leaf icon?', createdAt: ago(1.5) },
        { projectId: project.id, taskId: menuTask.id, authorId: admin.id, authorRole: 'admin', body: 'Yes, adding a "V" leaf badge, and a filter at the top of the menu.', createdAt: ago(1.2) },
      ],
    });
    await log('TASK_COMMENTED', `Georges Haddad commented on ${menuTask.title}`, { taskId: menuTask.id, title: menuTask.title, name: 'Georges Haddad' }, true, ago(1.5), u.georges.id);

    await thread(project.id, [
      [admin, 'Welcome to your project portal, Lina and Georges! Everything about the website lives here: progress, files, meetings and messages.', 40],
      [u.lina, 'Thank you Michael! I uploaded the menu PDF and our logo files.', 39],
      [admin, 'Got them. The designs for the homepage are ready for your review this week.', 25],
      [u.georges, 'We just got new photos of the terrace, uploading them now.', 9],
      [admin, 'They look beautiful. I will use the sunset one as the homepage hero.', 8.8],
      [u.lina, 'Quick question: can guests book for groups larger than 10 through the site?', 1],
      [admin, 'Yes, the WhatsApp message will include the group size, and for 10+ I will add a note that you will call them back to confirm.', 0.9],
      [u.lina, 'Great, thank you!', 0.2],
    ], log);

    await file(project.id, u.lina, 'Saffron-Menu-2026.pdf', 'application/pdf', 2_480_113, 39, log);
    await file(project.id, u.lina, 'saffron-logo.svg', 'image/svg+xml', 18_452, 39, log);
    await file(project.id, admin, 'Homepage-design-v2.png', 'image/png', 1_904_220, 20, log);
    await file(project.id, u.georges, 'terrace-sunset.jpg', 'image/jpeg', 3_402_996, 9, log);
    await file(project.id, admin, 'internal-notes-hosting.txt', 'text/plain', 1_204, 6, log, { visibleToClient: false });

    // Meetings: a held one with notes, an upcoming confirmed one, a pending proposal.
    const held = await prisma.meeting.create({
      data: {
        projectId: project.id, milestoneId: ms[1].id, title: 'Design review', agenda: 'Walk through the homepage and menu designs in both languages.',
        location: 'https://meet.google.com/xqe-ruvb-kpt', startsAt: at(ago(19), 10), durationMinutes: 45, status: 'held',
        proposedById: admin.id, proposedByRole: 'admin', createdByRole: 'admin', confirmedAt: ago(21),
        outputSummary: 'We reviewed the homepage and menu designs. The dark theme with gold accents is approved. Lina wants the reservation button visible at all times on mobile.',
        outputSavedAt: ago(19), outputPublishedAt: ago(19), acknowledgedAt: ago(18), acknowledgedById: u.lina.id, createdAt: ago(22),
        actionItems: {
          create: [
            { text: 'Make the reservation button sticky on mobile', owner: 'admin', position: 0, doneAt: ago(10), doneById: admin.id },
            { text: 'Send the final Arabic menu translation', owner: 'client', position: 1, doneAt: ago(15), doneById: u.lina.id },
            { text: 'Share opening hours for Ramadan', owner: 'client', position: 2 },
          ],
        },
        comments: { create: [{ authorId: u.lina.id, authorRole: 'client', body: 'Thanks for the clear notes!', createdAt: ago(18) }] },
      },
    });
    await log('MEETING_NOTES_PUBLISHED', `Notes published for ${held.title}`, { meetingId: held.id, title: held.title }, true, ago(19));
    const next = await prisma.meeting.create({
      data: {
        projectId: project.id, milestoneId: build.id, title: 'Build walkthrough', agenda: 'Demo of the live menu and the reservation flow.',
        location: 'https://meet.google.com/hwd-mnzo-acq', startsAt: at(ahead(2), 11), durationMinutes: 30, status: 'confirmed',
        proposedById: u.lina.id, proposedByRole: 'client', createdByRole: 'admin', confirmedAt: ago(1), createdAt: ago(2),
      },
    });
    await log('MEETING_CONFIRMED', `Meeting confirmed: ${next.title}`, { meetingId: next.id, title: next.title }, true, ago(1), u.lina.id);
    await prisma.meeting.create({
      data: {
        projectId: project.id, title: 'Launch planning', agenda: 'Domain, launch date and social media announcement.',
        location: 'Saffron House, Gemmayzeh', startsAt: at(ahead(9), 15), durationMinutes: 60, status: 'proposed',
        proposedById: u.georges.id, proposedByRole: 'client', createdByRole: 'client', createdAt: ago(0.5),
      },
    });
  }

  // ---- Project 2: Nour (Arabic, in review) --------------------------------
  {
    const { project, ms, log } = await buildProject({
      lead: leads.nour, admin, name: 'متجر نور الإلكتروني', status: 'review',
      summary: 'متجر شوبيفاي باللغتين مع الدفع عند الاستلام وصفحات منتجات تشرح المكونات.',
      startedDaysAgo: 32, etaDays: 6, members: [u.nour],
      milestones: [
        { title: 'الاكتشاف والهوية', description: 'تحديد الفئات والمنتجات واستكمال الهوية البصرية.', status: 'done', days: 10, due: -22, doneAgo: 23,
          approval: 'ممتاز، الألوان مريحة جداً.', tasks: [['اجتماع البداية', 'done', true], ['لوحة الألوان والخطوط', 'done', true]] },
        { title: 'التصميم', description: 'تصميم الصفحة الرئيسية وصفحات المنتجات والسلة.', status: 'done', days: 14, due: -9, doneAgo: 10,
          tasks: [['الصفحة الرئيسية', 'done', true], ['صفحة المنتج', 'done', true], ['السلة وإتمام الطلب', 'done', true]] },
        { title: 'إعداد المتجر', description: 'إعداد شوبيفاي، الشحن، والدفع عند الاستلام.', status: 'in_progress', days: 14, due: 2,
          tasks: [['إعداد مناطق الشحن', 'done', true], ['إضافة 48 منتجاً', 'in_progress', true], ['الدفع عند الاستلام', 'done', true], ['ربط التحليلات', 'todo', false]] },
        { title: 'الإطلاق', description: 'إضافة المنتجات والاختبار والإطلاق.', status: 'todo', days: 7, due: 6,
          tasks: [['اختبار الطلبات', 'todo', true], ['تدريب على إدارة المتجر', 'todo', true]] },
      ],
    });
    const setup = ms[2];
    const rv = await prisma.milestoneReview.create({
      data: {
        projectId: project.id, milestoneId: setup.id, status: 'pending',
        note: 'المتجر جاهز على رابط المعاينة. جربي إضافة منتج للسلة وإتمام طلب تجريبي بالدفع عند الاستلام.',
        link: 'https://nour-skincare-preview.myshopify.com', requestedById: admin.id, requestedAt: ago(0.6), emailSent: true,
      },
    });
    await log('MILESTONE_REVIEW_REQUESTED', `Approval requested: ${setup.title}`, { milestoneId: setup.id, reviewId: rv.id, title: setup.title }, true, ago(0.6));
    await thread(project.id, [
      [admin, 'أهلاً نور! هذه بوابة مشروعك، ستجدين هنا كل التحديثات والملفات والاجتماعات.', 31],
      [u.nour, 'شكراً مايكل! أرسلت صور المنتجات في قسم الملفات.', 30],
      [admin, 'وصلت، الصور ممتازة. سأبدأ بتصميم صفحة المنتج هذا الأسبوع.', 29],
      [u.nour, 'هل يمكن إضافة قسم "الأكثر مبيعاً" في الصفحة الرئيسية؟', 6],
      [admin, 'أكيد، أضفته تحت البانر الرئيسي مباشرة. يمكنك رؤيته على رابط المعاينة.', 5.8],
      [u.nour, 'رائع! سأجرب الطلب التجريبي اليوم.', 0.3],
    ], log);
    await file(project.id, u.nour, 'صور-المنتجات.zip', 'application/zip', 48_200_119, 30, log);
    await file(project.id, u.nour, 'قائمة-الأسعار.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 34_882, 28, log);
    await file(project.id, admin, 'تصميم-صفحة-المنتج.png', 'image/png', 1_420_330, 14, log);
    const m = await prisma.meeting.create({
      data: {
        projectId: project.id, milestoneId: ms[1].id, title: 'مراجعة التصميم', agenda: 'مراجعة الصفحة الرئيسية وصفحة المنتج.',
        location: 'https://meet.google.com/bnc-tqwe-zrp', startsAt: at(ago(12), 9), durationMinutes: 30, status: 'held',
        proposedById: admin.id, proposedByRole: 'admin', createdByRole: 'admin', confirmedAt: ago(13),
        outputSummary: 'تمت الموافقة على التصميم. نور تريد إبراز المكونات الطبيعية في صفحة المنتج وإضافة قسم للأسئلة الشائعة.',
        outputSavedAt: ago(12), outputPublishedAt: ago(12), createdAt: ago(14),
        actionItems: { create: [
          { text: 'إضافة قسم الأسئلة الشائعة', owner: 'admin', position: 0, doneAt: ago(8), doneById: admin.id },
          { text: 'إرسال نصوص الأسئلة الشائعة', owner: 'client', position: 1 },
        ] },
      },
    });
    await log('MEETING_NOTES_PUBLISHED', `Notes published for ${m.title}`, { meetingId: m.id, title: m.title }, true, ago(12));
    await prisma.meeting.create({
      data: {
        projectId: project.id, milestoneId: ms[3].id, title: 'تدريب على إدارة المتجر', agenda: 'كيفية إضافة المنتجات ومتابعة الطلبات.',
        location: 'https://meet.google.com/kzp-ruex-wqa', startsAt: at(ahead(4), 8), durationMinutes: 60, status: 'confirmed',
        proposedById: admin.id, proposedByRole: 'admin', createdByRole: 'admin', confirmedAt: ago(0.5), createdAt: ago(1),
      },
    });
  }

  // ---- Project 3: Atlas (completed, with private review) ------------------
  {
    const { project, ms, log } = await buildProject({
      lead: leads.atlas, admin, name: 'Atlas Logistics website & tracker', status: 'completed',
      summary: 'Corporate site in English and Arabic with a live shipment tracker connected to the Atlas API.',
      startedDaysAgo: 114, etaDays: -60, completedDaysAgo: 58, members: [u.omar],
      milestones: [
        { title: 'Discovery', description: 'Sitemap, API review, content plan.', status: 'done', days: 7, due: -105, doneAgo: 106, tasks: [['API review', 'done', true], ['Sitemap', 'done', true]] },
        { title: 'Design', description: 'Corporate pages and tracker UI.', status: 'done', days: 14, due: -90, doneAgo: 91, tasks: [['Tracker UI', 'done', true], ['Corporate pages', 'done', true]] },
        { title: 'Build & integration', description: 'Next.js build and tracking API integration.', status: 'done', days: 21, due: -68, doneAgo: 68, tasks: [['Tracking API integration', 'done', true], ['Quote form', 'done', true]] },
        { title: 'Launch', description: 'QA, performance, go live.', status: 'done', days: 7, due: -60, doneAgo: 59, approval: 'Live and working perfectly. Thank you!', tasks: [['Lighthouse 95+', 'done', true], ['Go live', 'done', true]] },
      ],
    });
    await log('STATUS_CHANGED', 'Status changed from In progress to Completed', { from: 'in_progress', to: 'completed' }, true, ago(58));
    const round = await prisma.completionRound.create({ data: { projectId: project.id, openedAt: ago(58) } });
    await prisma.clientReview.create({
      data: {
        projectId: project.id, roundId: round.id, userId: u.omar.id, reviewerName: 'Omar Khalil', reviewerEmail: u.omar.email, locale: 'en',
        completion: 'confirmed', answeredAt: ago(57), confirmedAt: ago(57), submittedAt: ago(57),
        overall: 5, recommend: 10, portalEase: 5, painPoints: J([]), quality: 5, deadlines: 4, requirements: 5, value: 5,
        responsiveness: 5, updates: 5, involvement: 5,
        wentWell: 'Michael understood our API quickly and the tracker works better than the one from our previous agency. Weekly updates in the portal meant I never had to chase anyone.',
        improve: 'The integration phase ran a few days over, mostly because of our API, but a heads-up earlier would have helped.',
      },
    });
    await log('PROJECT_COMPLETION_CONFIRMED', 'Omar Khalil confirmed the project is complete', { name: 'Omar Khalil' }, true, ago(57), u.omar.id);
    await log('CLIENT_REVIEW_SUBMITTED', 'Omar Khalil submitted a review', { name: 'Omar Khalil' }, false, ago(57), u.omar.id);
    await thread(project.id, [
      [admin, 'Welcome Omar! The API docs look clear, I will start with the tracker prototype.', 113],
      [u.omar, 'The tracker is live and our customer service calls already dropped. Great work.', 57],
    ], log);
    await file(project.id, u.omar, 'Atlas-Brand-Guidelines.pdf', 'application/pdf', 6_204_118, 113, log);
    await file(project.id, admin, 'Launch-checklist.pdf', 'application/pdf', 220_440, 60, log);
  }

  // ---- Project 4: Bloom (planning, just started) --------------------------
  {
    const { project, log } = await buildProject({
      lead: leads.bloom, admin, name: 'Bloom Academy landing page', status: 'planning',
      summary: 'A cheerful landing page that gets parents to register their teens for the summer English course.',
      startedDaysAgo: 6, etaDays: 14, members: [u.sara],
      milestones: [
        { title: 'Copy & structure', description: 'Sections, copy and registration fields.', status: 'in_progress', days: 4, due: 1,
          tasks: [['Kick-off call', 'done', true], ['Section outline', 'in_progress', true], ['Registration form fields', 'todo', true]] },
        { title: 'Design & build', description: 'Design and build in one pass.', status: 'todo', days: 8, due: 10, tasks: [['Hero section', 'todo', true], ['Teacher bios', 'todo', true]] },
        { title: 'Launch', description: 'Testing and launch.', status: 'todo', days: 3, due: 14, tasks: [['Launch', 'todo', true]] },
      ],
    });
    await thread(project.id, [
      [admin, 'Hi Sara, welcome! I drafted the section outline, have a look when you can.', 5],
      [u.sara, 'Thanks! Could we add a short FAQ for parents about class times?', 1],
    ], log);
    await file(project.id, u.sara, 'Course-outline-Summer-2027.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 88_310, 4, log);
  }

  // ---- Contact messages ---------------------------------------------------
  await prisma.contactMessage.createMany({
    data: [
      { name: 'Hadi Rahme', email: 'hadi.rahme@gmail.com', message: 'Hi Michael, loved the Arabic typography on your portfolio. Are you open to a freelance collaboration with our agency in Beirut?', createdAt: ago(0.4) },
      { name: 'Joanna Fischer', email: 'joanna@northwindstudio.com', message: 'We have a React project that needs RTL support. Do you do short consulting calls?', createdAt: ago(2), read: true, emailSent: true },
      { name: 'سامر يوسف', email: 'samer.youssef@outlook.com', message: 'مرحباً، أريد الاستفسار عن تكلفة موقع لمكتب محاماة صغير.', createdAt: ago(3.5), emailSent: true },
      { name: 'Leila Barakat', email: 'leila.b@techhub.jo', message: 'Would you like to speak at our frontend meetup in Amman next month about bilingual interfaces?', createdAt: ago(8), read: true, emailSent: true },
    ],
  });

  // ---- Site problems ------------------------------------------------------
  await prisma.errorEvent.createMany({
    data: [
      { fingerprint: 'demo-email-timeout', source: 'email', message: 'Resend request timed out after 10s', path: '/api/portal/messages', count: 2, firstSeenAt: ago(3), lastSeenAt: ago(1), alertedAt: ago(3) },
      { fingerprint: 'demo-browser-img', source: 'browser', message: 'Failed to load image: /projects/cover.webp', path: '/ar', count: 5, firstSeenAt: ago(12), lastSeenAt: ago(9), alertedAt: ago(12), resolvedAt: ago(8) },
    ],
  });

  // ---- Analytics (last 45 days) -------------------------------------------
  const paths = ['/', '/', '/', '/ar', '/ar', '/work-with-me', '/blog', '/blog/building-rtl-interfaces', '/ar/work-with-me'];
  const countries = ['LB', 'SY', 'AE', 'JO', 'SA', 'DE', 'US', 'EG', 'GB'];
  const sources = [
    { referrer: 'https://www.google.com/' }, { referrer: 'https://www.instagram.com/' }, { referrer: 'https://www.linkedin.com/' },
    { referrer: null }, { referrer: null }, { referrer: 'https://github.com/', utmSource: 'github' },
    { referrer: 'https://www.instagram.com/', utmSource: 'instagram', utmMedium: 'social', utmCampaign: 'portfolio-launch' },
  ];
  const events = [];
  for (let d = 45; d >= 0; d--) {
    const sessions = 12 + Math.floor(Math.random() * 18) + Math.floor((45 - d) / 3);
    for (let s = 0; s < sessions; s++) {
      const sessionId = randomBytes(8).toString('hex');
      const device = pick(['mobile', 'mobile', 'mobile', 'desktop', 'desktop', 'tablet']);
      const country = pick(countries);
      const src = pick(sources);
      const base = ago(d, Math.random() * 23);
      const pages = 1 + Math.floor(Math.random() * 3);
      for (let p = 0; p < pages; p++) {
        events.push({ type: 'page_view', path: pick(paths), device, country, sessionId, ...src, createdAt: new Date(base.getTime() + p * 60000) });
      }
      const r = Math.random();
      if (r < 0.18) events.push({ type: 'cta_click', path: '/', label: pick(['whatsapp', 'work-with-me', 'mailto', 'project-live']), device, country, sessionId, createdAt: new Date(base.getTime() + 90000) });
      if (r < 0.08) {
        events.push({ type: 'survey_started', path: '/work-with-me', device, country, sessionId, createdAt: new Date(base.getTime() + 120000) });
        const steps = 1 + Math.floor(Math.random() * 4);
        for (let st = 1; st <= steps; st++) events.push({ type: 'survey_step_completed', path: '/work-with-me', meta: J({ step: st }), device, country, sessionId, createdAt: new Date(base.getTime() + 120000 + st * 45000) });
        events.push({ type: steps === 4 && Math.random() < 0.6 ? 'survey_submitted' : 'survey_abandoned', path: '/work-with-me', device, country, sessionId, createdAt: new Date(base.getTime() + 400000) });
      }
    }
  }
  for (let i = 0; i < events.length; i += 1000) await prisma.analyticsEvent.createMany({ data: events.slice(i, i + 1000) });

  console.log('Demo data seeded into the LOCAL database.');
  console.log(`  Requests: ${LEADS.length}, projects: 4, analytics events: ${events.length}`);
  console.log(`  Admin: ${ADMIN_EMAIL} at /admin/login (password from ADMIN_PASSWORD_HASH)`);
  console.log(`  Client logins (password "${DEMO_PASSWORD}") at /portal/login:`);
  for (const k of ['lina', 'georges', 'nour', 'omar', 'sara']) console.log(`    ${u[k].email}  (${u[k].name})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
